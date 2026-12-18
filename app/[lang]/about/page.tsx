import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { Branch, Fern, TreeRings } from "@/components/ui/botanicals";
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
    title: lang === "bg" ? "За мен: психолог и психотерапевт в Шумен" : "About me: psychologist in Shumen",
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
      <PageHero title={t.about.title} lead={t.about.subtitle} crumbs={crumbs} />

      {/* Bio */}
      <section className="relative overflow-hidden bg-paper py-14 lg:py-20">
        <TreeRings className="pointer-events-none absolute -left-48 bottom-0 h-[36rem] w-[36rem] text-forest-900/[0.05]" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="relative mx-auto w-[min(80vw,21rem)] lg:mx-0 lg:ml-6 lg:w-auto" data-reveal="left">
            <div className="relative aspect-[4/5] lg:h-[min(64svh,32rem)]">
              <div className="leaf-shape-lg absolute inset-0 translate-x-4 translate-y-3 rotate-[3deg] overflow-hidden bg-forest-800" aria-hidden="true">
                <Fern className="absolute -right-8 bottom-0 h-[95%] w-auto text-sage-300/25" seed={5} />
              </div>
              <div className="leaf-shape-lg relative h-full w-full overflow-hidden bg-paper-2 shadow-[0_30px_60px_-34px_rgba(17,48,26,0.55)]">
                <Image
                  src={SITE.portrait}
                  alt={lang === "bg" ? "Психолог Теодора Бояджиева" : "Psychologist Teodora Boyadzhieva"}
                  fill
                  preload
                  sizes="(min-width: 1024px) 420px, 80vw"
                  className="object-cover object-[50%_22%]"
                  quality={85}
                />
              </div>
              <Branch className="pointer-events-none absolute -left-14 -top-12 w-56 rotate-[-16deg] text-moss-400/40" seed={9} />
            </div>
          </div>
          <div>
            <p className="display-md max-w-2xl leading-snug text-forest-900" data-reveal>
              {about.intro[lang]}
            </p>
            <div className="mt-6 max-w-2xl space-y-4 text-[1.06rem] leading-[1.75] text-ink-soft">
              {about.paragraphs[lang].map((p, i) => (
                <p key={i} data-reveal style={delay(80 + i * 60)}>
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Approach */}
      <section className="bg-paper-2 py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
          <figure className="leaf-shape relative overflow-hidden bg-forest-800 px-8 py-10 text-paper md:px-10" data-reveal>
            <Fern className="pointer-events-none absolute -right-2 bottom-0 h-full w-auto text-sage-300/15" seed={5} />
            <blockquote className="relative font-display text-[1.45rem] leading-snug md:text-[1.65rem]">{about.quote[lang]}</blockquote>
            <figcaption className="relative mt-5 text-[0.98rem] text-sage-200">{SITE.name[lang]}</figcaption>
          </figure>
          <div data-reveal style={delay(100)}>
            <h2 className="display-md text-forest-900">{t.about.methodsTitle}</h2>
            <ul className="leaf-list leaf-columns mt-6 text-[1.05rem] text-ink-soft [--leaf-columns-gap:2rem]">
              {about.methods.map((m) => (
                <li key={m.bg}>{m[lang]}</li>
              ))}
            </ul>
            <h2 className="mt-10 font-display text-[1.35rem] text-forest-900">{t.about.membershipsTitle}</h2>
            <ul className="leaf-list mt-4 space-y-2.5 text-[1.05rem] text-ink-soft">
              {about.memberships.map((m) => (
                <li key={m.bg}>
                  {m.href ? (
                    <a
                      href={m.href}
                      target="_blank"
                      rel="noopener"
                      className="underline decoration-forest-700/35 underline-offset-4 transition-colors hover:text-forest-900 hover:decoration-forest-700"
                    >
                      {m[lang]}
                    </a>
                  ) : (
                    m[lang]
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Education, training and experience */}
      <section className="bg-paper py-14 lg:py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-2 lg:gap-14 xl:grid-cols-3">
          {(
            [
              [t.about.educationTitle, about.education],
              [t.about.qualificationsTitle, about.qualifications],
              [t.about.experienceTitle, about.experience],
            ] as const
          ).map(([title, items], i) => (
            <div key={title} data-reveal style={delay(i * 100)}>
              <h2 className="display-md text-forest-900">{title}</h2>
              <div className="mt-7">
                <Timeline items={items.map((e) => ({ title: e.title[lang], place: e.place[lang] }))} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <CtaBand locale={lang} settings={settings} />
      <JsonLd data={personJsonLd(settings, lang)} />
    </>
  );
}
