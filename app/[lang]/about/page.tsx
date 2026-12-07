import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { LeafLink } from "@/components/ui/LeafButton";
import { Fern, TreeRings } from "@/components/ui/botanicals";
import { JsonLd } from "@/components/ui/JsonLd";
import { Timeline } from "@/components/sections/Timeline";
import { CtaBand } from "@/components/sections/CtaBand";
import { about } from "@/lib/content/about";
import { href, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, pageAlternates, personJsonLd } from "@/lib/seo";
import { SITE, absoluteUrl } from "@/lib/site";
import { delay } from "@/lib/style";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildMetadata({
    locale: lang,
    title: lang === "bg" ? "За мен: психолог и психотерапевт в Шумен" : "About me: psychologist and psychotherapist in Shumen",
    description:
      lang === "bg"
        ? "Теодора Бояджиева е психолог-консултант, психотерапевт и хипнотерапевт в Шумен. Образование, квалификации, опит и подходи в работата."
        : "Teodora Boyadzhieva is a counselling psychologist, psychotherapist and hypnotherapist in Shumen. Education, training, experience and approach.",
    path: href(lang, "about"),
    alternates: pageAlternates("about"),
    image: { url: absoluteUrl(SITE.portrait), alt: SITE.name[lang], width: 1200, height: 1500 },
  });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const settings = await getSettings();
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.about, path: href(lang, "about") },
  ];

  return (
    <>
      <PageHero eyebrow={t.about.eyebrow} title={t.about.title} lead={t.about.subtitle} crumbs={crumbs} />

      <section className="relative overflow-hidden bg-paper py-20 md:py-32">
        <TreeRings className="pointer-events-none absolute -left-48 bottom-0 h-[36rem] w-[36rem] text-forest-900/[0.05]" />
        <div className="mx-auto grid max-w-7xl gap-16 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <div className="relative">
            <div className="lg:sticky lg:top-28">
              <div className="relative mx-auto max-w-md" data-reveal="left">
                <div className="arch absolute inset-0 -translate-x-4 translate-y-4 border border-moss-400/50" aria-hidden="true" />
                <div className="arch relative aspect-[4/5] overflow-hidden bg-paper-2">
                  <Image
                    src={SITE.portrait}
                    alt={lang === "bg" ? "Психолог Теодора Бояджиева" : "Psychologist Teodora Boyadzhieva"}
                    fill
                    preload
                    sizes="(min-width: 1024px) 440px, 90vw"
                    className="object-cover object-[50%_20%]"
                    quality={85}
                  />
                </div>
              </div>
            </div>
          </div>
          <div>
            <p className="font-display text-[1.9rem] leading-snug text-forest-900 md:text-[2.3rem]" data-reveal>
              {about.intro[lang]}
            </p>
            <div className="mt-8 space-y-5 text-[1.06rem] leading-[1.8] text-ink-soft">
              {about.paragraphs[lang].map((p, i) => (
                <p key={i} data-reveal style={delay(80 + i * 60)}>
                  {p}
                </p>
              ))}
            </div>
            <figure className="relative mt-12 bg-forest-900 px-8 py-10 text-paper leaf-shape" data-reveal>
              <Fern className="pointer-events-none absolute -right-2 bottom-0 h-full w-auto text-sage-300/15" seed={5} />
              <blockquote className="relative font-display text-[1.55rem] italic leading-snug md:text-[1.8rem]">{about.quote[lang]}</blockquote>
              <figcaption className="relative mt-5 text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-sage-300">{SITE.name[lang]}</figcaption>
            </figure>

            <div className="mt-16" data-reveal>
              <h2 className="display-md text-forest-900">{t.about.methodsTitle}</h2>
              <ul className="leaf-list mt-7 grid gap-x-8 gap-y-3 text-[1.05rem] text-ink-soft sm:grid-cols-2">
                {about.methods.map((m) => (
                  <li key={m.bg}>{m[lang]}</li>
                ))}
              </ul>
            </div>

            <div className="mt-16" data-reveal>
              <h2 className="display-md text-forest-900">{t.about.educationTitle}</h2>
              <div className="mt-8">
                <Timeline items={about.education.map((e) => ({ title: e.title[lang], place: e.place[lang] }))} />
              </div>
            </div>

            <div className="mt-16" data-reveal>
              <h2 className="display-md text-forest-900">{t.about.qualificationsTitle}</h2>
              <div className="mt-8">
                <Timeline items={about.qualifications.map((e) => ({ title: e.title[lang], place: e.place[lang] }))} />
              </div>
            </div>

            <div className="mt-16" data-reveal>
              <h2 className="display-md text-forest-900">{t.about.experienceTitle}</h2>
              <div className="mt-8">
                <Timeline items={about.experience.map((e) => ({ title: e.title[lang], place: e.place[lang] }))} />
              </div>
            </div>

            <div className="mt-16 border-t border-forest-900/15 pt-10" data-reveal>
              <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-muted" style={{ fontFamily: "var(--font-sans)" }}>
                {t.about.membershipsTitle}
              </h2>
              <ul className="mt-5 space-y-3">
                {about.memberships.map((m) => (
                  <li key={m.bg} className="font-display text-[1.35rem] leading-snug text-forest-900">
                    {m[lang]}
                  </li>
                ))}
              </ul>
              <div className="mt-12">
                <LeafLink href={href(lang, "book")}>{t.about.cta}</LeafLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand locale={lang} settings={settings} />
      <JsonLd data={personJsonLd(settings, lang)} />
    </>
  );
}
