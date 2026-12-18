import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { readSettings } from "@/lib/store/settings";
import { addMessage, updateMessage } from "@/lib/store/records";
import { newId, storageErrorMessage } from "@/lib/store/json";
import { emailStatus, notifyRecipients, sendEmail } from "@/lib/email/send";
import { contactAutoReply, contactDoctorEmail } from "@/lib/email/templates";
import { formatPhone } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { plainText } from "@/lib/sanitize";

const schema = z.object({
  name: z.string().trim().min(3).max(120),
  email: z.email().max(160),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => !v || (/^[+\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 8))
    .optional()
    .default(""),
  message: z.string().trim().min(10).max(4000),
  consent: z.literal(true),
  website: z.string().optional().default(""),
  locale: z.enum(["bg", "en"]).default("bg"),
});

export async function POST(request: NextRequest) {
  if (!rateLimit(`contact:${clientIp(request.headers)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ error: "invalid", fields }, { status: 400 });
  }
  const input = parsed.data;
  if (input.website) return NextResponse.json({ ok: true });

  const settings = await readSettings();
  const name = plainText(input.name, 120);
  const message = plainText(input.message, 4000);

  const id = newId("msg_");
  let stored = true;
  try {
    await addMessage({
      id,
      createdAt: new Date().toISOString(),
      name,
      email: input.email,
      phone: input.phone,
      message,
      locale: input.locale,
      read: false,
    });
  } catch (error) {
    // Email delivery still matters more than the archive copy.
    stored = false;
    console.error("[contact] could not store message", storageErrorMessage(error), error);
  }

  const toDoctor = contactDoctorEmail({ name, email: input.email, phone: input.phone, message, locale: input.locale });
  const reply = contactAutoReply(input.locale, {
    name,
    message,
    practicePhone: formatPhone(settings.contact.phone, input.locale),
    practiceEmail: settings.contact.email,
    viberLink: absoluteUrl("/api/viber"),
  });
  const [doctorResult, clientResult] = await Promise.all([
    sendEmail({
      to: notifyRecipients(settings.contact),
      subject: toDoctor.subject,
      html: toDoctor.html,
      text: toDoctor.text,
      replyTo: input.email,
    }),
    sendEmail({ to: input.email, subject: reply.subject, html: reply.html, text: reply.text, replyTo: notifyRecipients(settings.contact)[0] }),
  ]);

  // Nothing reached the psychologist: neither saved nor emailed. Tell the visitor so they can call instead.
  if (!stored && emailStatus(doctorResult) !== "sent") {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  if (stored) {
    await updateMessage(id, { doctorEmailStatus: emailStatus(doctorResult), clientEmailStatus: emailStatus(clientResult) }).catch((error) =>
      console.error("[contact] could not record email status", error),
    );
  }

  return NextResponse.json({ ok: true });
}
