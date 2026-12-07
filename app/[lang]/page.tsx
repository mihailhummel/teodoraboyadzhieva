import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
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
import { Branch, Fern } from "@/components/ui/botanicals";
import { JsonLd } from "@/components/ui/JsonLd";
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

function SectionHead({ title, className = "", dark = false }: { title: string; className?: string; dark?: boolean }) {
  return (
    <h2 className={`display-lg max-w-3xl ${dark ? "text-paper" : "text-forest-900"} ${className}`} data-reveal>
      {title}
    </h2>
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
      <Hero locale={locale} phone={settings.contact.phone} />
      <Intro locale={locale} />

      {/* How I can help */}
      <section id="help" aria-label={t.home.helpEyebrow} className="relative overflow-hidden bg-paper-2 py-16 lg:py-24">
        <Branch className="pointer-events-none absolute -right-14 -top-16 w-72 rotate-[150deg] text-moss-400/25" seed={14} />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <ScrollText
            text={t.home.helpText}
            className="max-w-5xl font-display text-[1.5rem] leading-[1.35] text-forest-900 md:text-[clamp(1.75rem,2.3vw,2.2rem)] md:leading-[1.3]"
          />
        </div>
      </section>

      {/* What people come with */}
      <section className="relative bg-paper py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <SectionHead title={t.home.areasTitle} />
            <p className="mt-5 max-w-sm text-[1.05rem] leading-relaxed text-ink-soft" data-reveal style={delay(120)}>
              {t.services.lead}
            </p>
            <div className="mt-7" data-reveal style={delay(200)}>
              <VineLink href={`${href(locale, "services")}#conditions`} className="text-forest-800">
                {t.services.conditionsTitle}
              </VineLink>
            </div>
          </div>
          <div data-reveal style={delay(120)}>
            <Areas items={areas} />
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="relative overflow-hidden bg-paper-2 py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionHead title={t.home.servicesTitle} />
            <div data-reveal style={delay(160)}>
              <VineLink href={href(locale, "services")} className="text-forest-800">
                {t.nav.allServices}
              </VineLink>
            </div>
          </div>
          <div className="mt-8" data-reveal style={delay(120)}>
            <ServicesShowcase items={showcase} moreLabel={t.common.learnMore} />
          </div>
        </div>
      </section>

      {/* First steps */}
      <section className="on-dark grain relative isolate overflow-hidden bg-forest-800 py-16 text-paper lg:py-24">
        <div className="absolute -left-[10%] bottom-[-30%] -z-10 h-[60vh] w-[60vh] animate-drift-slow rounded-full bg-[radial-gradient(circle,rgba(107,156,87,0.35),transparent_65%)] blur-2xl" />
        <Fern className="pointer-events-none absolute -right-10 top-10 -z-10 h-[90%] w-auto text-sage-300/15" seed={3} />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHead title={t.home.pathTitle} dark />
          <div className="mt-12 md:mt-14">
            <PathJourney steps={t.home.path} />
          </div>
        </div>
      </section>

      {/* Booking */}
      <section id="booking" className="relative scroll-mt-16 bg-paper-2 py-14 lg:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <SectionHead title={t.home.bookingTitle} />
              <p className="mt-3 max-w-3xl text-[1.05rem] leading-relaxed text-ink-soft" data-reveal style={delay(120)}>
                {t.home.bookingLead}
              </p>
            </div>
            <a href={telHref(settings.contact.phone)} className="group" data-reveal style={delay(200)}>
              <span className="block text-[0.95rem] text-muted">{t.common.callUs}</span>
              <span className="mt-1 block font-display text-[1.8rem] leading-none text-forest-900 transition-colors group-hover:text-moss-500">
                {formatPhone(settings.contact.phone, locale)}
              </span>
            </a>
          </div>
          <div className="mt-6" data-reveal="fade" style={delay(120)}>
            <Booking locale={locale} settings={settings} />
          </div>
        </div>
      </section>

      {/* Prices */}
      <section className="bg-paper py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <SectionHead title={t.home.pricesTitle} />
            <p className="mt-5 max-w-sm text-[1.05rem] leading-relaxed text-ink-soft" data-reveal style={delay(120)}>
              {t.home.pricesNote}
            </p>
            <ul className="leaf-list mt-7 space-y-3 text-[1.02rem] text-ink-soft" data-reveal style={delay(200)}>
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
        <section className="bg-paper-2 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <SectionHead title={t.home.articlesTitle} />
              <div data-reveal style={delay(160)}>
                <VineLink href={href(locale, "articles")} className="text-forest-800">
                  {t.home.articlesAll}
                </VineLink>
              </div>
            </div>
            <div className="mt-10 grid gap-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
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
      <section className="bg-paper py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <SectionHead title={t.home.faqTitle} />
            <div className="mt-7" data-reveal style={delay(160)}>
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
