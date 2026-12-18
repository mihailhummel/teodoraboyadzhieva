import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, Panel, Status } from "@/components/admin/ui";
import { requireAdmin, adminPasswordState } from "@/lib/auth/session";
import { readArticles } from "@/lib/store/articles";
import { readBookings, readMessages } from "@/lib/store/records";
import { readSettings } from "@/lib/store/settings";
import { databaseStatus } from "@/lib/store/db";
import { defaultSettings } from "@/lib/store/defaults";
import { syncUpcomingBookings } from "@/lib/booking/sync";
import { isGoogleCalendarConfigured } from "@/lib/booking/google";
import { isEmailConfigured, notifyRecipients } from "@/lib/email/send";
import { formatDateLong, formatTime } from "@/lib/booking/time";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Табло" };

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function Dashboard() {
  await requireAdmin();
  const db = await databaseStatus();
  // Live: apply what was deleted or moved in Google Calendar before counting upcoming sessions.
  if (db !== "error") await syncUpcomingBookings();
  // With a broken database connection the dashboard still opens, so the status below can explain the problem.
  const [articles, bookings, messages, settings] =
    db === "error"
      ? [[], [], [], await readSettings().catch(() => structuredClone(defaultSettings))]
      : await Promise.all([readArticles(), readBookings(), readMessages(), readSettings()]);
  const now = Date.now();
  const upcoming = bookings.filter((b) => b.status === "confirmed" && Date.parse(b.end) > now).slice(0, 6);
  const unread = messages.filter((m) => !m.read).length;
  const tz = settings.booking.timezone;
  const pw = adminPasswordState();

  const stats = [
    { label: "Предстоящи часове", value: bookings.filter((b) => b.status === "confirmed" && Date.parse(b.end) > now).length, href: "/adminpanel/bookings" },
    { label: "Непрочетени съобщения", value: unread, href: "/adminpanel/messages" },
    { label: "Публикувани статии", value: articles.filter((a) => a.status === "published").length, href: "/adminpanel/articles" },
  ];

  return (
    <div className="space-y-8">
      <AdminTitle title="Здравейте!" lead="Оттук управлявате статиите, часовете, съобщенията и данните, които се показват в сайта." />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group rounded-[3px_28px_3px_28px] bg-forest-900 p-6 text-paper transition-colors hover:bg-forest-800">
            <span className="block font-display text-[3rem] leading-none text-honey-soft">{s.value}</span>
            <span className="mt-2 block text-[0.9rem] text-sage-200">{s.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Panel title="Следващи часове">
          {upcoming.length === 0 ? (
            <p className="text-[0.95rem] text-muted">Няма предстоящи часове, записани през сайта.</p>
          ) : (
            <ul className="divide-y divide-forest-900/10">
              {upcoming.map((b) => (
                <li key={b.id} className="py-3">
                  <p className="font-semibold text-forest-900">
                    {formatDateLong(new Date(b.start), "bg", tz)}, {formatTime(new Date(b.start), "bg", tz)}
                  </p>
                  <p className="text-[0.9rem] text-ink-soft">
                    {b.name}, {b.typeLabel}, {b.format === "online" ? "онлайн" : "в кабинета"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Свързани услуги">
          <ul className="divide-y divide-forest-900/10">
            <Status
              ok={db === "ok"}
              label="База данни (Supabase)"
              hint={
                db === "error"
                  ? "DATABASE_URL е зададен, но връзката не успява. Проверете адреса и дали SQL миграцията е изпълнена."
                  : "Часове, съобщения, статии, снимки и настройки. Настройва се с DATABASE_URL. Без нея данните не се запазват в Vercel."
              }
            />
            <Status
              ok={isGoogleCalendarConfigured()}
              label="Google Календар"
              hint="Свободните часове се взимат от календара и новите часове се добавят в него. Настройва се с GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY и GOOGLE_CALENDAR_ID."
            />
            <Status
              ok={isEmailConfigured()}
              label="Имейли (Resend)"
              hint="Потвърждения към клиента и известия към вас. Настройва се с RESEND_API_KEY и EMAIL_FROM."
            />
            <Status
              ok={pw.configured && !pw.devDefault}
              label="Собствена парола"
              hint="Задайте ADMIN_PASSWORD и ADMIN_SESSION_SECRET в настройките на хостинга."
            />
            <Status
              ok={!SITE_URL.includes("localhost")}
              label="Адрес на сайта"
              hint="NEXT_PUBLIC_SITE_URL трябва да е истинският домейн, за да са верни картата на сайта и споделянията."
            />
          </ul>
          <p className="mt-4 text-[0.85rem] text-muted">Известията за часове и съобщения отиват на: {notifyRecipients(settings.contact).join(", ")}</p>
        </Panel>
      </div>
    </div>
  );
}
