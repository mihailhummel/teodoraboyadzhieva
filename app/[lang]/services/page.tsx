import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { LeafLink } from "@/components/ui/LeafButton";
import { Prices } from "@/components/sections/Prices";
import { CtaBand } from "@/components/sections/CtaBand";
import { JsonLd } from "@/components/ui/JsonLd";
import { conditionGroups, services } from "@/lib/content/services";
import { href, isLocale, serviceHref } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getSettings } from "@/lib/store/settings";
import { BUSINESS_ID, buildMetadata, pageAlternates } from "@/lib/seo";
import { formatPrice } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";
import { delay } from "@/lib/style";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildMetadata({
    locale: lang,
    title: lang === "bg" ? "Услуги и цени: психотерапия, консултиране, хипнотерапия" : "Services and fees: therapy, counselling, hypnotherapy",
    description:
      lang === "bg"
        ? "Индивидуална психотерапия, консултиране на двойки и семейства, детски психолог, онлайн консултации, хипнотерапия и тренинги в Шумен. Цени и записване."
        : "Individual therapy, couples and family counselling, child psychology, online sessions, hypnotherapy and workshops in Shumen. Fees and booking.",
    path: href(lang, "services"),
    alternates: pageAlternates("services"),
  });
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const settings = await getSettings();
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.services, path: href(lang, "services") },
  ];
  const priceOf = (id?: string) => settings.prices.find((p) => p.id === id);

  const catalog = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: t.services.title,
    url: absoluteUrl(href(lang, "services")),
    provider: { "@id": BUSINESS_ID },
    itemListElement: services.map((s) => {
      const p = priceOf(s.priceId);
      return {
        "@type": "Offer",
        url: absoluteUrl(serviceHref(lang, s.id)),
        itemOffered: { "@type": "Service", name: s.title[lang], description: s.short[lang] },
        ...(p ? { price: p.price, priceCurrency: "EUR" } : {}),
      };
    }),
  };

  return (
    <>
      <PageHero eyebrow={t.services.eyebrow} title={t.services.title} lead={t.services.lead} crumbs={crumbs}>
        <LeafLink href={href(lang, "book")} variant="light">
          {t.services.pageCta}
        </LeafLink>
      </PageHero>

      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-16 px-5 sm:px-8 md:grid-cols-2">
          {services.map((s, i) => {
            const p = priceOf(s.priceId);
            return (
              <article key={s.id} className="group" data-reveal style={delay((i % 2) * 120)}>
                <Link href={serviceHref(lang, s.id)} className="block">
                  <div className={`relative aspect-[3/2] overflow-hidden bg-paper-3 ${i % 2 ? "leaf-shape" : "rounded-[72px_4px_72px_4px]"}`}>
                    <Image
                      src={s.image}
                      alt={s.imageAlt[lang]}
                      fill
                      sizes="(min-width: 768px) 45vw, 100vw"
                      quality={75}
                      className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="mt-6 flex items-baseline justify-between gap-6">
                    <h2 className="font-display text-[1.9rem] leading-tight text-forest-900 transition-colors group-hover:text-moss-500 md:text-[2.2rem]">
                      {s.title[lang]}
                    </h2>
                    {p && (
                      <p className="shrink-0 font-display text-[1.6rem] text-forest-700">
                        {formatPrice(p.price, settings, lang)}
                      </p>
                    )}
                  </div>
                  <p className="mt-3 max-w-xl text-[1rem] leading-relaxed text-ink-soft">{s.short[lang]}</p>
                  <span className="vine-link mt-4 text-sm text-forest-700">{t.common.learnMore}</span>
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section id="conditions" className="scroll-mt-24 bg-paper-2 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow" data-reveal>
            {t.services.conditionsEyebrow}
          </p>
          <h2 className="display-lg mt-5 max-w-3xl text-forest-900" data-reveal style={delay(80)}>
            {t.services.conditionsTitle}
          </h2>
          <div className="mt-14 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {conditionGroups.map((g, i) => (
              <div key={g.title.bg} data-reveal style={delay((i % 3) * 100)}>
                <h3 className="border-b border-forest-900/15 pb-4 font-display text-[1.6rem] text-forest-900">{g.title[lang]}</h3>
                <ul className="leaf-list mt-5 space-y-2.5 text-[0.98rem] leading-relaxed text-ink-soft">
                  {g.items[lang].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="prices" className="scroll-mt-24 bg-paper py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow" data-reveal>
              {t.home.pricesEyebrow}
            </p>
            <h2 className="display-lg mt-5 text-forest-900" data-reveal style={delay(80)}>
              {t.home.pricesTitle}
            </h2>
            <p className="mt-6 max-w-sm text-[1rem] leading-relaxed text-ink-soft" data-reveal style={delay(140)}>
              {t.home.pricesNote}
            </p>
            <ul className="leaf-list mt-8 space-y-3 text-[0.98rem] text-ink-soft" data-reveal style={delay(200)}>
              {t.services.principles.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div data-reveal style={delay(100)}>
            <Prices locale={lang} settings={settings} />
            <div className="mt-10">
              <LeafLink href={href(lang, "book")}>{t.services.pageCta}</LeafLink>
            </div>
          </div>
        </div>
      </section>

      <CtaBand locale={lang} settings={settings} />
      <JsonLd data={catalog} />
    </>
  );
}
