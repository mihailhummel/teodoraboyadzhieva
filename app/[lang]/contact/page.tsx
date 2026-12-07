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
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} lead={t.contact.lead} crumbs={crumbs} compact />

      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-16 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div className="space-y-12">
            <div data-reveal>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">{t.contact.phone}</p>
              <a href={telHref(c.phone)} className="mt-2 block font-display text-[2.6rem] leading-none text-forest-900 transition-colors hover:text-moss-500 md:text-[3.2rem]">
                {formatPhone(c.phone, lang)}
              </a>
            </div>
            <div data-reveal style={delay(80)}>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">{t.contact.email}</p>
              <a href={`mailto:${c.email}`} className="mt-2 block break-all font-display text-[1.6rem] leading-tight text-forest-900 transition-colors hover:text-moss-500 md:text-[1.9rem]">
                {c.email}
              </a>
            </div>
            <div data-reveal style={delay(140)}>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">{t.contact.address}</p>
              <address className="mt-2 font-display text-[1.6rem] not-italic leading-snug text-forest-900 md:text-[1.9rem]">
                {c.street[lang]}
                <br />
                {c.office[lang]}
                <br />
                {c.postalCode} {c.city[lang]}
              </address>
              <a href={directions} target="_blank" rel="noopener noreferrer" className="vine-link mt-4 text-sm text-forest-700">
                {t.contact.directions}
              </a>
            </div>
            <div data-reveal style={delay(200)}>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">{t.contact.hours}</p>
              <dl className="mt-4 divide-y divide-forest-900/10 border-y border-forest-900/10">
                {rows.map((r) => (
                  <div key={r.label} className="flex justify-between gap-6 py-3 text-[0.98rem]">
                    <dt className="text-ink-soft">{r.label}</dt>
                    <dd className={r.hours ? "font-semibold tabular-nums text-forest-900" : "text-muted"}>{r.hours || t.contact.closed}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[0.82rem] text-muted">{t.booking.timezoneNote}</p>
            </div>
            {hasSocial && (
              <div data-reveal style={delay(240)}>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">{t.contact.social}</p>
                <div className="mt-3 text-forest-900">
                  <SocialLinks settings={settings} />
                </div>
              </div>
            )}
          </div>

          <div className="lg:pt-2" data-reveal style={delay(120)}>
            <div className="rounded-[4px_48px_4px_48px] bg-paper-2 p-6 sm:p-10">
              <h2 className="display-md text-forest-900">{t.contact.formTitle}</h2>
              <div className="mt-8">
                <ContactForm locale={lang} f={t.form} privacyHref={href(lang, "privacy")} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label={t.contact.mapTitle} className="relative h-[60vh] min-h-[24rem] border-t border-forest-900/10 bg-paper-2">
        <OfficeMap lat={c.lat} lng={c.lng} label={`${c.street[lang]}, ${c.office[lang]}`} title={t.contact.mapTitle} />
      </section>
    </>
  );
}
