import { BookingWidget } from "./BookingWidget";
import { bookableTypes } from "@/lib/booking/availability";
import { href, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatPhone, formatPrice, telHref, viberHref } from "@/lib/format";
import { Fern } from "@/components/ui/botanicals";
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
      <div className="rounded-[4px_40px_4px_40px] bg-card p-8 sm:p-12">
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
      viberHref={viberHref(c.phone)}
      initialType={initialType}
      t={t.booking}
      f={t.form}
      minutesLabel={t.common.minutes}
    />
  );
}

/** Green band holding the booking panel, with an optional heading and phone number. */
export function BookingBand({
  locale,
  settings,
  initialType,
  heading = true,
}: {
  locale: Locale;
  settings: Settings;
  initialType?: string;
  heading?: boolean;
}) {
  const t = getDictionary(locale);
  return (
    <section id="booking" className="on-dark relative isolate scroll-mt-16 overflow-clip bg-forest-800 py-12 text-paper lg:py-14">
      <div className="absolute -left-[10%] bottom-[-35%] -z-10 h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(107,156,87,0.35),transparent_65%)]" />
      <Fern className="pointer-events-none absolute -right-6 top-6 -z-10 hidden h-[85%] w-auto text-sage-300/15 lg:block" seed={3} />
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {heading && (
          <div className="mb-7 grid gap-5 px-1 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h2 className="display-lg text-paper" data-reveal>
                {t.home.bookingTitle}
              </h2>
              <p className="mt-3 max-w-3xl text-[1.05rem] leading-relaxed text-sage-100" data-reveal>
                {t.home.bookingLead}
              </p>
            </div>
            <a href={telHref(settings.contact.phone)} className="group" data-reveal>
              <span className="block text-[0.95rem] text-sage-200">{t.common.callUs}</span>
              <span className="mt-1 block font-display text-[1.8rem] leading-none text-paper transition-colors group-hover:text-sage-200">
                {formatPhone(settings.contact.phone, locale)}
              </span>
            </a>
          </div>
        )}
        <div data-reveal="fade">
          <Booking locale={locale} settings={settings} initialType={initialType} />
        </div>
      </div>
    </section>
  );
}
