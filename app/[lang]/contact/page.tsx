import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/contact/ContactForm";
import { OfficeMap } from "@/components/contact/OfficeMap";
import { SocialLinks } from "@/components/site/Footer";
import { LeafAnchor } from "@/components/ui/LeafButton";
import { Fern } from "@/components/ui/botanicals";
import { href, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, pageAlternates } from "@/lib/seo";
import { formatPhone, scheduleRows, telHref } from "@/lib/format";
import { delay } from "@/lib/style";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const settings = await getSettings();
  const c = settings.contact;
  return buildMetadata({
    locale: lang,
    title: lang === "bg" ? "Контакти и адрес на кабинета в Шумен" : "Contact and office address in Shumen",
    description:
      lang === "bg"
        ? `Кабинет: ${c.street.bg}, ${c.office.bg}, Шумен. Телефон ${formatPhone(c.phone, "bg")}. Пишете ми или запазете час онлайн.`
        : `Office: ${c.street.en}, ${c.office.en}, Shumen. Phone ${formatPhone(c.phone, "en")}. Write to me or book online.`,
    path: href(lang, "contact"),
    alternates: pageAlternates("contact"),
  });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const settings = await getSettings();
  const c = settings.contact;
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.contact, path: href(lang, "contact") },
  ];
  const rows = scheduleRows(settings.booking.weekly, t.weekdays, lang);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
  const hasSocial = Object.values(settings.social).some(Boolean);

  return (
    <>
      <PageHero title={t.contact.title} lead={t.contact.lead} crumbs={crumbs} compact />

      <section className="bg-paper py-12 lg:py-16">
        <div className="mx-auto grid max-w-7xl items-stretch gap-6 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
          {/* Details */}
          <div className="on-dark leaf-shape relative isolate overflow-clip bg-forest-800 p-7 text-paper sm:p-9" data-reveal>
            <Fern className="pointer-events-none absolute -bottom-6 -right-8 -z-10 h-[70%] w-auto text-sage-300/15" seed={13} />
            <p className="text-[0.95rem] text-sage-200">{t.contact.phone}</p>
            <a href={telHref(c.phone)} className="mt-1 block font-display text-[2.2rem] leading-none text-paper transition-colors hover:text-sage-200 md:text-[2.5rem]">
              {formatPhone(c.phone, lang)}
            </a>

            <p className="mt-7 text-[0.95rem] text-sage-200">{t.contact.email}</p>
            <a href={`mailto:${c.email}`} className="mt-1 block break-all text-[1.1rem] font-semibold text-paper transition-colors hover:text-sage-200">
              {c.email}
            </a>

            <p className="mt-7 text-[0.95rem] text-sage-200">{t.contact.address}</p>
            <address className="mt-1 text-[1.1rem] font-semibold not-italic leading-snug text-paper">
              {c.street[lang]}, {c.office[lang]}
              <br />
              {c.postalCode} {c.city[lang]}
            </address>

            <div className="mt-8 border-t border-sage-300/20 pt-6">
              <p className="text-[0.95rem] text-sage-200">{t.contact.hours}</p>
              <dl className="mt-3 space-y-1.5">
                {rows.map((r) => (
                  <div key={r.label} className="flex justify-between gap-6 text-[1rem]">
                    <dt className="text-sage-100">{r.label}</dt>
                    <dd className={r.hours ? "text-right font-semibold tabular-nums text-paper" : "text-sage-300"}>
                      {r.hours
                        ? r.hours.split(", ").map((h) => (
                            <span key={h} className="block whitespace-nowrap">
                              {h}
                            </span>
                          ))
                        : t.contact.closed}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            {hasSocial && (
              <div className="mt-6 text-paper">
                <SocialLinks settings={settings} />
              </div>
            )}
          </div>

          {/* Form */}
          <div className="rounded-[4px_40px_4px_40px] bg-card p-6 shadow-[0_30px_60px_-40px_rgba(17,48,26,0.45)] ring-1 ring-forest-900/[0.07] sm:p-9" data-reveal style={delay(120)}>
            <h2 className="display-md text-forest-900">{t.contact.formTitle}</h2>
            <div className="mt-6">
              <ContactForm locale={lang} f={t.form} privacyHref={href(lang, "privacy")} />
            </div>
          </div>
        </div>
      </section>

      {/* Map */}
      <section aria-label={t.contact.mapTitle} className="relative isolate bg-paper">
        <div className="relative h-[min(60svh,30rem)] min-h-[22rem] border-y border-forest-900/10">
          <OfficeMap lat={c.lat} lng={c.lng} label={`${c.street[lang]}, ${c.office[lang]}`} title={t.contact.mapTitle} />
        </div>
        <div className="pointer-events-none relative z-[1100] mx-auto max-w-7xl px-4 sm:px-8 lg:absolute lg:inset-x-0 lg:top-8">
          <div className="pointer-events-auto -mt-10 max-w-sm rounded-[4px_28px_4px_28px] bg-card p-6 shadow-[0_24px_50px_-30px_rgba(17,48,26,0.6)] ring-1 ring-forest-900/[0.07] max-lg:mb-10 lg:mt-0">
            <p className="font-display text-[1.35rem] leading-snug text-forest-900">
              {c.street[lang]}, {c.office[lang]}
            </p>
            <p className="mt-1 text-[1rem] text-ink-soft">
              {c.postalCode} {c.city[lang]}
            </p>
            <div className="mt-5">
              <LeafAnchor href={directions} target="_blank" rel="noopener noreferrer" size="sm">
                {t.contact.directions}
              </LeafAnchor>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
