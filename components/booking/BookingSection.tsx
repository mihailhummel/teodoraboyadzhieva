import { BookingWidget } from "./BookingWidget";
import { bookableTypes } from "@/lib/booking/availability";
import { href, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatPhone, formatPrice, telHref } from "@/lib/format";
import type { Settings } from "@/lib/types";

/** Server wrapper that prepares localized, serialisable props for the booking widget. */
export function Booking({ locale, settings, initialType }: { locale: Locale; settings: Settings; initialType?: string }) {
  const t = getDictionary(locale);
  const b = settings.booking;
  const types = bookableTypes(settings).map((p) => ({
    id: p.id,
    name: p.name[locale],
    durationMin: p.durationMin,
    priceLabel: formatPrice(p.price, settings, locale),
  }));

  if (!b.enabled || types.length === 0 || (!b.allowOffice && !b.allowOnline)) {
    return (
      <div className="rounded-[4px_48px_4px_48px] bg-paper p-8 ring-1 ring-forest-900/10 sm:p-12">
        <p className="max-w-xl text-[1.05rem] leading-relaxed text-ink-soft">{t.booking.disabled}</p>
        <a href={telHref(settings.contact.phone)} className="mt-6 block font-display text-[2.2rem] text-forest-900 hover:text-moss-500">
          {formatPhone(settings.contact.phone, locale)}
        </a>
      </div>
    );
  }

  const c = settings.contact;
  return (
    <BookingWidget
      locale={locale}
      types={types}
      reasons={settings.reasons.map((r) => ({ id: r.id, label: r.label[locale] }))}
      allowOffice={b.allowOffice}
      allowOnline={b.allowOnline}
      timezone={b.timezone}
      officeAddress={`${c.street[locale]}, ${c.office[locale]}, ${c.city[locale]}`}
      privacyHref={href(locale, "privacy")}
      initialType={initialType}
      t={t.booking}
      f={t.form}
      minutesLabel={t.common.minutes}
    />
  );
}
