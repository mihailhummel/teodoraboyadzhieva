import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/contact/ContactForm";
import { OfficeMap } from "@/components/contact/OfficeMap";
import { SocialLinks } from "@/components/site/Footer";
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
  const rows = scheduleRows(settings.booking.weekly, t.weekdays);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
  const hasSocial = Object.values(settings.social).some(Boolean);

  return (
    <>
      <PageHero title={t.contact.title} lead={t.contact.lead} crumbs={crumbs} compact />

      <section className="bg-paper py-14 lg:py-16">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="space-y-8">
            <div data-reveal>
              <p className="text-[0.95rem] font-semibold text-muted">{t.contact.phone}</p>
              <a href={telHref(c.phone)} className="mt-1.5 block font-display text-[2.3rem] leading-none text-forest-900 transition-colors hover:text-moss-500 md:text-[2.7rem]">
                {formatPhone(c.phone, lang)}
              </a>
            </div>
            <div data-reveal style={delay(80)}>
              <p className="text-[0.95rem] font-semibold text-muted">{t.contact.email}</p>
              <a href={`mailto:${c.email}`} className="mt-1.5 block break-all font-display text-[1.45rem] leading-tight text-forest-900 transition-colors hover:text-moss-500 md:text-[1.6rem]">
                {c.email}
              </a>
            </div>
            <div data-reveal style={delay(140)}>
              <p className="text-[0.95rem] font-semibold text-muted">{t.contact.address}</p>
              <address className="mt-1.5 font-display text-[1.45rem] not-italic leading-snug text-forest-900 md:text-[1.6rem]">
                {c.street[lang]}, {c.office[lang]}
                <br />
                {c.postalCode} {c.city[lang]}
              </address>
              <a href={directions} target="_blank" rel="noopener noreferrer" className="vine-link mt-3 text-[0.95rem] text-forest-700">
                {t.contact.directions}
              </a>
            </div>
            {hasSocial && (
              <div data-reveal style={delay(200)}>
                <p className="text-[0.95rem] font-semibold text-muted">{t.contact.social}</p>
                <div className="mt-3 text-forest-900">
                  <SocialLinks settings={settings} />
                </div>
              </div>
            )}
          </div>

          <div data-reveal style={delay(120)}>
            <div className="rounded-[4px_48px_4px_48px] bg-paper-2 p-6 sm:p-8">
              <h2 className="display-md text-forest-900">{t.contact.formTitle}</h2>
              <div className="mt-6">
                <ContactForm locale={lang} f={t.form} privacyHref={href(lang, "privacy")} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label={t.contact.mapTitle} className="bg-paper-2 py-14 lg:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div data-reveal>
            <h2 className="display-md text-forest-900">{t.contact.hours}</h2>
            <dl className="mt-6 divide-y divide-forest-900/10 border-y border-forest-900/10">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-6 py-2.5 text-[1rem]">
                  <dt className="text-ink-soft">{r.label}</dt>
                  <dd className={r.hours ? "font-semibold tabular-nums text-forest-900" : "text-muted"}>{r.hours || t.contact.closed}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[0.92rem] text-muted">{t.booking.timezoneNote}</p>
          </div>
          <div className="relative h-[min(58svh,30rem)] min-h-[22rem] overflow-hidden rounded-[4px_48px_4px_48px] ring-1 ring-forest-900/10" data-reveal="fade">
            <OfficeMap lat={c.lat} lng={c.lng} label={`${c.street[lang]}, ${c.office[lang]}`} title={t.contact.mapTitle} />
          </div>
        </div>
      </section>
    </>
  );
}
