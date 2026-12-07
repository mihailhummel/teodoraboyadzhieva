import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { Marquee } from "@/components/home/Marquee";
import { ScrollText } from "@/components/home/ScrollText";
import { Areas, type AreaItem } from "@/components/home/Areas";
import { ServicesShowcase } from "@/components/home/ServicesShowcase";
import { PathJourney } from "@/components/home/PathJourney";
import { Booking } from "@/components/booking/BookingSection";
import { Prices } from "@/components/sections/Prices";
import { ArticleCard } from "@/components/sections/ArticleCard";
import { FaqList } from "@/components/sections/FaqList";
import { CtaBand } from "@/components/sections/CtaBand";
import { VineLink } from "@/components/ui/LeafButton";
import { Fern } from "@/components/ui/botanicals";
import { JsonLd } from "@/components/ui/JsonLd";
import { about } from "@/lib/content/about";
import { faq, fillFaq } from "@/lib/content/faq";
import { services } from "@/lib/content/services";
import { href, isLocale, serviceHref, type Locale, type ServiceId } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getPublishedArticles } from "@/lib/store/articles";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, pageAlternates, personJsonLd } from "@/lib/seo";
import { formatPhone, telHref } from "@/lib/format";
import { delay } from "@/lib/style";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return buildMetadata({
    locale: lang,
    title: t.meta.homeTitle,
    absoluteTitle: true,
    description: t.meta.homeDescription,
    path: href(lang, "home"),
    alternates: pageAlternates("home"),
  });
}

const areaLinks: ServiceId[] = ["individual", "children", "individual", "couples", "hypnotherapy", "group"];

function SectionHead({ eyebrow, title, className = "", dark = false }: { eyebrow: string; title: string; className?: string; dark?: boolean }) {
  return (
    <div className={className}>
      <p className={`eyebrow ${dark ? "on-dark" : ""}`} data-reveal>
        {eyebrow}
      </p>
      <h2 className={`display-lg mt-5 max-w-3xl ${dark ? "text-paper" : "text-forest-900"}`} data-reveal style={delay(80)}>
        {title}
      </h2>
    </div>
  );
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const t = getDictionary(locale);
  const [settings, articles] = await Promise.all([getSettings(), getPublishedArticles()]);

  const areas: AreaItem[] = t.areas.map((a, i) => ({
    ...a,
    href: serviceHref(locale, areaLinks[i] ?? "individual"),
    linkLabel: t.common.learnMore,
  }));
  const showcase = services.map((s) => ({
    id: s.id,
    href: serviceHref(locale, s.id),
    title: s.menuTitle[locale],
    text: s.short[locale],
    image: s.image,
    imageAlt: s.imageAlt[locale],
  }));
  const latest = articles.slice(0, 3);
  const faqItems = faq.slice(0, 5).map((f) => fillFaq(f, settings));

  return (
    <>
      <Hero locale={locale} />
      <Intro locale={locale} />
      <Marquee items={about.methods.map((m) => m[locale])} label={t.about.methodsTitle} />

      {/* How I can help */}
      <section id="help" className="relative bg-paper py-24 md:py-36">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow" data-reveal>
            {t.home.helpEyebrow}
          </p>
          <ScrollText
            text={t.home.helpText}
            className="mt-8 max-w-5xl font-display text-[1.7rem] leading-[1.3] text-forest-900 md:text-[2.5rem] md:leading-[1.22]"
          />
          <div className="mt-24 grid gap-14 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <div>
              <SectionHead eyebrow={t.home.areasEyebrow} title={t.home.areasTitle} />
              <p className="mt-6 max-w-sm text-[1rem] leading-relaxed text-ink-soft" data-reveal style={delay(160)}>
                {t.services.lead}
              </p>
              <div className="mt-8" data-reveal style={delay(220)}>
                <VineLink href={`${href(locale, "services")}#conditions`} className="text-forest-800">
                  {t.services.conditionsTitle}
                </VineLink>
              </div>
            </div>
            <div data-reveal style={delay(120)}>
              <Areas items={areas} />
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="relative overflow-hidden bg-paper-2 py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead eyebrow={t.home.servicesEyebrow} title={t.home.servicesTitle} />
            <div data-reveal style={delay(160)}>
              <VineLink href={href(locale, "services")} className="text-forest-800">
                {t.nav.allServices}
              </VineLink>
            </div>
          </div>
          <div className="mt-14" data-reveal style={delay(120)}>
            <ServicesShowcase items={showcase} moreLabel={t.common.learnMore} />
          </div>
        </div>
      </section>

      {/* First steps */}
      <section className="on-dark grain relative isolate overflow-hidden bg-forest-900 py-24 text-paper md:py-32">
        <div className="absolute -left-[10%] bottom-[-30%] -z-10 h-[60vh] w-[60vh] animate-drift-slow rounded-full bg-[radial-gradient(circle,rgba(125,154,105,0.3),transparent_65%)] blur-2xl" />
        <Fern className="pointer-events-none absolute -right-10 top-10 -z-10 h-[90%] w-auto text-sage-300/15" seed={3} />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHead eyebrow={t.home.pathEyebrow} title={t.home.pathTitle} dark />
          <div className="mt-16 md:mt-20">
            <PathJourney steps={t.home.path} />
          </div>
        </div>
      </section>

      {/* Booking */}
      <section id="booking" className="relative scroll-mt-20 bg-paper-2 py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <SectionHead eyebrow={t.home.bookingEyebrow} title={t.home.bookingTitle} />
              <p className="lead mt-6 max-w-2xl" data-reveal style={delay(140)}>
                {t.home.bookingLead}
              </p>
            </div>
            <a href={telHref(settings.contact.phone)} className="group" data-reveal style={delay(200)}>
              <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted">{t.common.callUs}</span>
              <span className="mt-1 block font-display text-[1.8rem] leading-none text-forest-900 transition-colors group-hover:text-moss-500">
                {formatPhone(settings.contact.phone, locale)}
              </span>
            </a>
          </div>
          <div className="mt-12" data-reveal="fade" style={delay(120)}>
            <Booking locale={locale} settings={settings} />
          </div>
        </div>
      </section>

      {/* Prices */}
      <section className="bg-paper py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <SectionHead eyebrow={t.home.pricesEyebrow} title={t.home.pricesTitle} />
            <p className="mt-6 max-w-sm text-[1rem] leading-relaxed text-ink-soft" data-reveal style={delay(160)}>
              {t.home.pricesNote}
            </p>
            <ul className="leaf-list mt-8 space-y-3 text-[0.98rem] text-ink-soft" data-reveal style={delay(220)}>
              {t.services.principles.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div data-reveal style={delay(120)}>
            <Prices locale={locale} settings={settings} />
          </div>
        </div>
      </section>

      {/* Articles */}
      {latest.length > 0 && (
        <section className="border-t border-forest-900/10 bg-paper py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead eyebrow={t.home.articlesEyebrow} title={t.home.articlesTitle} />
              <div data-reveal style={delay(160)}>
                <VineLink href={href(locale, "articles")} className="text-forest-800">
                  {t.home.articlesAll}
                </VineLink>
              </div>
            </div>
            <div className="mt-14 grid gap-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
              {latest.map((a, i) => (
                <div key={a.id} data-reveal style={delay(i * 120)}>
                  <ArticleCard article={a} locale={locale} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="bg-paper-2 py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <SectionHead eyebrow={t.home.faqEyebrow} title={t.home.faqTitle} />
            <div className="mt-8" data-reveal style={delay(160)}>
              <VineLink href={href(locale, "faq")} className="text-forest-800">
                {t.home.faqAll}
              </VineLink>
            </div>
          </div>
          <div data-reveal style={delay(120)}>
            <FaqList items={faqItems} locale={locale} />
          </div>
        </div>
      </section>

      <CtaBand locale={locale} settings={settings} />
      <JsonLd data={personJsonLd(settings, locale)} />
    </>
  );
}
