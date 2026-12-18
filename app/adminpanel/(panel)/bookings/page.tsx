import type { Metadata } from "next";
import { AdminTitle, EmailDelivery, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { requireAdmin } from "@/lib/auth/session";
import { readBookings } from "@/lib/store/records";
import { readSettings } from "@/lib/store/settings";
import { syncUpcomingBookings } from "@/lib/booking/sync";
import { isGoogleCalendarConfigured } from "@/lib/booking/google";
import { cancelBookingAction, deleteBookingAction } from "@/app/adminpanel/actions";
import { formatDateLong, formatTime } from "@/lib/booking/time";
import { formatPhone, telHref } from "@/lib/format";
import type { Booking } from "@/lib/types";

export const metadata: Metadata = { title: "Часове" };

function BookingRow({ b, tz, past }: { b: Booking; tz: string; past?: boolean }) {
  const start = new Date(b.start);
  const end = new Date(b.end);
  return (
    <li className={`grid gap-4 py-5 md:grid-cols-[14rem_1fr_auto] ${b.status === "cancelled" ? "opacity-55" : ""}`}>
      <div>
        <p className="font-semibold text-forest-900">{formatDateLong(start, "bg", tz)}</p>
        <p className="text-[0.95rem] tabular-nums text-ink-soft">
          {formatTime(start, "bg", tz)} - {formatTime(end, "bg", tz)}
        </p>
        {b.status === "cancelled" && (
          <p className="mt-1 text-[0.85rem] font-semibold text-clay">
            {b.cancelledBy === "calendar" ? "отменен (изтрит от Google Календар)" : "отменен"}
          </p>
        )}
        {b.status === "confirmed" && !b.googleEventId && isGoogleCalendarConfigured() && (
          <p className="mt-1 text-[0.85rem] font-semibold text-clay">не е в Google Календар, добавете го ръчно</p>
        )}
      </div>
      <div className="min-w-0 text-[0.95rem] leading-relaxed">
        <p className="font-display text-[1.3rem] text-forest-900">{b.name}</p>
        <p className="text-ink-soft">
          {b.typeLabel}, {b.format === "online" ? "онлайн" : "в кабинета"}
          {b.firstVisit ? ", първа консултация" : ""}
        </p>
        <p className="text-ink-soft">Причина: {b.reasonLabel}</p>
        {b.note && <p className="mt-1 whitespace-pre-line text-muted">„{b.note}“</p>}
        <EmailDelivery client={b.clientEmailStatus} doctor={b.doctorEmailStatus} />
        <p className="mt-1">
          <a href={telHref(b.phone)} className="underline">
            {formatPhone(b.phone)}
          </a>
          <span className="mx-2 text-muted">/</span>
          <a href={`mailto:${b.email}`} className="break-all underline">
            {b.email}
          </a>
        </p>
      </div>
      <div className="flex items-start gap-5 text-sm">
        {b.status === "confirmed" && !past && (
          <form action={cancelBookingAction}>
            <input type="hidden" name="id" value={b.id} />
            <ConfirmButton className="text-clay underline" message="Да отменя ли този час? Събитието ще бъде изтрито и от Google Календар. Клиентът не се уведомява автоматично, затова му се обадете.">
              Отмени
            </ConfirmButton>
          </form>
        )}
        {(past || b.status === "cancelled") && (
          <form action={deleteBookingAction}>
            <input type="hidden" name="id" value={b.id} />
            <ConfirmButton className="text-muted underline" message="Да изтрия ли записа окончателно? Това не може да бъде върнато.">
              Изтрий записа
            </ConfirmButton>
          </form>
        )}
      </div>
    </li>
  );
}

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function BookingsAdmin() {
  await requireAdmin();
  // Live: deleted or moved events in Google Calendar are applied before the list is shown.
  await syncUpcomingBookings();
  const [bookings, settings] = await Promise.all([readBookings(), readSettings()]);
  const now = Date.now();
  const upcoming = bookings.filter((b) => Date.parse(b.end) > now);
  const past = bookings.filter((b) => Date.parse(b.end) <= now).reverse();
  const tz = settings.booking.timezone;
  return (
    <div className="space-y-8">
      <AdminTitle
        title="Часове"
        lead="Часовете, записани през сайта, синхронизирани с Google Календар при всяко отваряне. Ако изтриете или преместите час в календара, промяната се вижда тук и часът се освобождава в сайта."
      />
      <Panel title="Предстоящи">
        {upcoming.length ? (
          <ul className="divide-y divide-forest-900/10">
            {upcoming.map((b) => (
              <BookingRow key={b.id} b={b} tz={tz} />
            ))}
          </ul>
        ) : (
          <p className="text-muted">Няма предстоящи часове.</p>
        )}
      </Panel>
      {past.length > 0 && (
        <Panel title="Минали">
          <ul className="divide-y divide-forest-900/10">
            {past.slice(0, 50).map((b) => (
              <BookingRow key={b.id} b={b} tz={tz} past />
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
