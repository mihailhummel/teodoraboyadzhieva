import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { readSettings } from "@/lib/store/settings";
import { addBooking, SlotTakenError, updateBooking, withBookingLock } from "@/lib/store/records";
import { newId, storageErrorMessage } from "@/lib/store/json";
import { bookableTypes, isStillAvailable } from "@/lib/booking/availability";
import { syncBookingsBetween } from "@/lib/booking/sync";
import { createCalendarEvent } from "@/lib/booking/google";
import { buildIcs } from "@/lib/booking/ics";
import { addDaysYmd, formatDateLong, formatTime, zonedParts, zonedToUtc } from "@/lib/booking/time";
import { emailStatus, notifyRecipients, sendEmail } from "@/lib/email/send";
import { bookingClientEmail, bookingDoctorEmail, type BookingEmailData } from "@/lib/email/templates";
import { formatPhone, formatPrice } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { plainText } from "@/lib/sanitize";
import type { Booking } from "@/lib/types";

const schema = z.object({
  typeId: z.string().min(1).max(40),
  format: z.enum(["office", "online"]),
  start: z.iso.datetime(),
  name: z.string().trim().min(3).max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]+$/)
    .refine((v) => {
      const n = v.replace(/\D/g, "").length;
      return n >= 8 && n <= 15;
    }),
  email: z.email().max(160),
  reasonId: z.string().min(1).max(40),
  note: z.string().max(1500).optional().default(""),
  firstVisit: z.boolean().optional().default(false),
  consent: z.literal(true),
  website: z.string().optional().default(""),
  locale: z.enum(["bg", "en"]).default("bg"),
});

export async function POST(request: NextRequest) {
  if (!rateLimit(`book:${clientIp(request.headers)}`, 6, 10 * 60_000)) {
    return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ error: "invalid", fields }, { status: 400 });
  }
  const input = parsed.data;
  // Bots fill the hidden field. Pretend success and do nothing.
  if (input.website) return NextResponse.json({ ok: true });

  const settings = await readSettings();
  if (!settings.booking.enabled) return NextResponse.json({ error: "disabled" }, { status: 503 });
  const type = bookableTypes(settings).find((p) => p.id === input.typeId);
  const reason = settings.reasons.find((r) => r.id === input.reasonId);
  if (!type) return NextResponse.json({ error: "invalid", fields: ["typeId"] }, { status: 400 });
  if (!reason) return NextResponse.json({ error: "invalid", fields: ["reasonId"] }, { status: 400 });
  if ((input.format === "office" && !settings.booking.allowOffice) || (input.format === "online" && !settings.booking.allowOnline)) {
    return NextResponse.json({ error: "invalid", fields: ["format"] }, { status: 400 });
  }

  const tz = settings.booking.timezone;
  const start = new Date(input.start);
  const end = new Date(start.getTime() + type.durationMin * 60_000);
  const startIso = start.toISOString();
  const ymd = zonedParts(start, tz).ymd;
  const locale = input.locale;
  const c = settings.contact;
  const officeAddress = `${c.street[locale]}, ${c.office[locale]}, ${c.postalCode} ${c.city[locale]}`;
  const location = input.format === "office" ? officeAddress : locale === "bg" ? "Онлайн, видео разговор" : "Online, video call";
  const note = plainText(input.note, 1500);
  const name = plainText(input.name, 120);

  let booking: Booking;
  try {
    booking = await withBookingLock(async () => {
      // Pick up anything the psychologist changed in Google Calendar on that day (deleted or moved sessions).
      await syncBookingsBetween(zonedToUtc(ymd, "00:00", tz), zonedToUtc(addDaysYmd(ymd, 1), "00:00", tz));
      if (!(await isStillAvailable(settings, type, startIso, ymd))) throw new SlotTakenError();
      const id = newId("bk_");
      const record: Booking = {
        id,
        createdAt: new Date().toISOString(),
        start: startIso,
        end: end.toISOString(),
        typeId: type.id,
        typeLabel: type.name.bg,
        format: input.format,
        reasonId: reason.id,
        reasonLabel: reason.label.bg,
        name,
        phone: input.phone,
        email: input.email,
        note,
        firstVisit: input.firstVisit,
        locale,
        status: "confirmed",
      };
      // Saved first: the database refuses overlapping bookings, so this is the final double-booking guard.
      await addBooking(record);
      try {
        record.googleEventId = await createCalendarEvent({
          summary: `${name}, ${type.name.bg}${input.format === "online" ? " (онлайн)" : ""}`,
          description: [
            `Причина: ${reason.label.bg}`,
            `Телефон: ${input.phone}`,
            `Имейл: ${input.email}`,
            `Първа консултация: ${input.firstVisit ? "да" : "не"}`,
            note ? `Бележка: ${note}` : "",
            "",
            "Записано от сайта.",
          ]
            .filter((l, i) => l || i > 4)
            .join("\n"),
          location: input.format === "office" ? `${c.street.bg}, ${c.office.bg}, ${c.city.bg}` : "Онлайн",
          start,
          end,
          timeZone: tz,
          bookingId: id,
        });
        if (record.googleEventId) await updateBooking(id, { googleEventId: record.googleEventId });
      } catch (error) {
        // The saved booking still blocks the slot, and the psychologist is notified by email either way.
        console.error("[booking] Google Calendar insert failed", error);
      }
      return record;
    });
  } catch (error) {
    if (error instanceof SlotTakenError) {
      return NextResponse.json({ error: "slot-taken" }, { status: 409 });
    }
    if (error instanceof Error && error.message === "calendar-unavailable") {
      return NextResponse.json({ error: "calendar-unavailable" }, { status: 503 });
    }
    console.error("[booking] failed", storageErrorMessage(error), error);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  const emailData = (l: "bg" | "en"): BookingEmailData => ({
    name,
    email: input.email,
    phone: input.phone,
    dateLabel: formatDateLong(start, l, tz),
    timeLabel: `${formatTime(start, l, tz)} - ${formatTime(end, l, tz)}`,
    typeLabel: `${type.name[l]}, ${type.durationMin} ${l === "bg" ? "мин." : "min"}`,
    formatLabel: input.format === "office" ? (l === "bg" ? "В кабинета" : "In the office") : l === "bg" ? "Онлайн" : "Online",
    reasonLabel: reason.label[l],
    note,
    firstVisit: input.firstVisit,
    priceLabel: formatPrice(type.price, settings, l),
    location: l === locale ? location : input.format === "office" ? `${c.street[l]}, ${c.office[l]}, ${c.postalCode} ${c.city[l]}` : l === "bg" ? "Онлайн, видео разговор" : "Online, video call",
    practicePhone: formatPhone(c.phone, l),
    practiceEmail: c.email,
    viberLink: absoluteUrl("/api/viber"),
  });

  const ics = buildIcs({
    uid: `${booking.id}@teodora-psychology`,
    start,
    end,
    summary: locale === "bg" ? `Консултация с Теодора Бояджиева` : `Session with Teodora Boyadzhieva`,
    description: `${type.name[locale]}\n${formatPhone(c.phone, locale)}`,
    location,
    organizerName: locale === "bg" ? "Теодора Бояджиева" : "Teodora Boyadzhieva",
    organizerEmail: c.email,
  });

  const client = bookingClientEmail(locale, emailData(locale));
  const doctor = bookingDoctorEmail(emailData("bg"));
  const [clientResult, doctorResult] = await Promise.all([
    sendEmail({
      to: input.email,
      subject: client.subject,
      html: client.html,
      text: client.text,
      // Client replies land in the practice inbox, together with the booking notifications.
      replyTo: notifyRecipients(c)[0],
      attachments: [{ filename: "consultation.ics", content: ics, contentType: "text/calendar" }],
    }),
    sendEmail({ to: notifyRecipients(c), subject: doctor.subject, html: doctor.html, text: doctor.text, replyTo: input.email }),
  ]);
  await updateBooking(booking.id, { clientEmailStatus: emailStatus(clientResult), doctorEmailStatus: emailStatus(doctorResult) }).catch((error) =>
    console.error("[booking] could not record email status", error),
  );

  return NextResponse.json({ ok: true, id: booking.id });
}
