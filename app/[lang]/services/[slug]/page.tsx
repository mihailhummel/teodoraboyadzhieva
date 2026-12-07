import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { PageHero } from "@/components/ui/PageHero";
import { LeafAnchor } from "@/components/ui/LeafButton";
import { Fern } from "@/components/ui/botanicals";
import { JsonLd } from "@/components/ui/JsonLd";
import { Booking } from "@/components/booking/BookingSection";
import { getService, services } from "@/lib/content/services";
import { href, isLocale, serviceHref, serviceIdFromSlug, serviceSlugs, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, serviceJsonLd } from "@/lib/seo";
import { formatPhone, formatPrice, telHref } from "@/lib/format";
import { delay } from "@/lib/style";

// The slug decides between the page and a real 404 status, so it is read before any Suspense
// boundary. Pages are prerendered, so a blocking navigation here is a fast static response.
export const instant = false;

export async function generateStaticParams() {
  const value = await rootLang();
  const lang: Locale = isLocale(value) ? value : "bg";
  return services.map((s) => ({ slug: serviceSlugs[s.id][lang] }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const id = serviceIdFromSlug(slug, lang);
  if (!id) return {};
  const s = getService(id);
  return buildMetadata({
    locale: lang,
    title: s.seoTitle[lang],
    description: s.seoDescription[lang],
    path: serviceHref(lang, id),
    alternates: { bg: serviceHref("bg", id), en: serviceHref("en", id) },
    image: { url: s.image.replace("w=2000", "w=1200"), alt: s.imageAlt[lang] },
  });
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const id = serviceIdFromSlug(slug, lang);
  if (!id) notFound();
  const s = getService(id);
  const t = getDictionary(lang);
  const settings = await getSettings();
  const price = settings.prices.find((p) => p.id === s.priceId);
  const bookable = price?.bookable ? price.id : undefined;
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.services, path: href(lang, "services") },
    { name: s.menuTitle[lang], path: serviceHref(lang, id) },
  ];

  return (
    <>
      <PageHero eyebrow={t.services.eyebrow} title={s.title[lang]} lead={s.lead[lang]} crumbs={crumbs} image={s.image} imageAlt={s.imageAlt[lang]}>
        <LeafAnchor href="#booking" variant="light">
          {t.services.pageCta}
        </LeafAnchor>
      </PageHero>

      <section className="relative bg-paper py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <div>
            <div className="space-y-6 text-[1.08rem] leading-[1.85] text-ink-soft">
              {s.body[lang].map((p, i) => (
                <p key={i} data-reveal style={delay(i * 60)}>
                  {p}
                </p>
              ))}
            </div>
            {s.highlight && (
              <blockquote className="mt-12 border-l border-moss-400 pl-6 font-display text-[1.7rem] italic leading-snug text-forest-800 md:text-[2rem]" data-reveal>
                {s.highlight[lang]}
              </blockquote>
            )}
            {s.list && s.listTitle && (
              <div className="mt-14" data-reveal>
                <h2 className="display-md text-forest-900">{s.listTitle[lang]}</h2>
                <ul className="leaf-list mt-7 grid gap-x-10 gap-y-3 text-[1.02rem] leading-relaxed text-ink-soft sm:grid-cols-2">
                  {s.list[lang].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="relative">
            <div className="leaf-shape relative overflow-hidden bg-forest-900 p-8 text-paper lg:sticky lg:top-28" data-reveal>
              <Fern className="pointer-events-none absolute -right-6 bottom-0 h-full w-auto text-sage-300/15" seed={13} />
              <p className="relative text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-sage-300">{t.services.priceFrom}</p>
              <p className="relative mt-2 font-display text-[3rem] leading-none text-honey-soft">
                {price ? formatPrice(price.price, settings, lang) : <span className="text-[1.7rem]">{t.common.priceOnRequest}</span>}
              </p>
              {price && (
                <p className="relative mt-3 text-[0.95rem] text-sage-200">
                  {t.services.duration}: {price.durationMin} {t.common.minutes}
                </p>
              )}
              {s.priceNote && <p className="relative mt-4 text-[0.9rem] leading-relaxed text-sage-200">{s.priceNote[lang]}</p>}
              <div className="relative mt-8 flex flex-col gap-5">
                <LeafAnchor href={bookable ? "#booking" : telHref(settings.contact.phone)} variant="light">
                  {bookable ? t.services.pageCta : t.common.callUs}
                </LeafAnchor>
                <a href={telHref(settings.contact.phone)} className="font-display text-[1.5rem] text-paper hover:text-honey-soft">
                  {formatPhone(settings.contact.phone, lang)}
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section id="booking" className="scroll-mt-20 bg-paper-2 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow" data-reveal>
            {t.home.bookingEyebrow}
          </p>
          <h2 className="display-lg mt-5 text-forest-900" data-reveal style={delay(80)}>
            {t.home.bookingTitle}
          </h2>
          <p className="lead mt-6 max-w-2xl" data-reveal style={delay(140)}>
            {t.home.bookingLead}
          </p>
          <div className="mt-12" data-reveal="fade">
            <Booking locale={lang} settings={settings} initialType={bookable} />
          </div>
        </div>
      </section>

      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="display-md text-forest-900" data-reveal>
            {t.services.relatedTitle}
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {s.related.map((rid, i) => {
              const r = getService(rid);
              return (
                <Link key={rid} href={serviceHref(lang, rid)} className="group block" data-reveal style={delay(i * 100)}>
                  <div className="leaf-shape-sm relative aspect-[4/3] overflow-hidden bg-paper-3">
                    <Image src={r.image} alt={r.imageAlt[lang]} fill sizes="(min-width: 768px) 30vw, 100vw" quality={75} className="object-cover transition-transform duration-[1.2s] group-hover:scale-[1.05]" />
                  </div>
                  <h3 className="mt-5 font-display text-[1.6rem] leading-tight text-forest-900 group-hover:text-moss-500">{r.menuTitle[lang]}</h3>
                  <p className="mt-2 line-clamp-2 text-[0.95rem] leading-relaxed text-ink-soft">{r.short[lang]}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <JsonLd
        data={serviceJsonLd({
          name: s.title[lang],
          description: s.seoDescription[lang],
          path: serviceHref(lang, id),
          price: price?.price,
          locale: lang,
          image: s.image,
        })}
      />
    </>
  );
}
