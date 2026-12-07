import Image from "next/image";
import { VineLink } from "@/components/ui/LeafButton";
import { Branch, TreeRings } from "@/components/ui/botanicals";
import { about } from "@/lib/content/about";
import { href, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { SITE } from "@/lib/site";
import { delay } from "@/lib/style";

/** "Hello, I am Teodora" section with the congress photo framed as a leaf. */
export function Intro({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).home;
  return (
    <section id="intro" className="relative overflow-hidden bg-paper py-24 md:py-36">
      <TreeRings className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] text-forest-900/[0.06]" />
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        <div className="relative mx-auto w-full max-w-md lg:mx-0" data-reveal="left">
          <Branch className="pointer-events-none absolute -left-16 -top-14 w-64 rotate-[-18deg] text-moss-400/25" seed={9} />
          <div className="leaf-shape relative aspect-[4/5] overflow-hidden bg-paper-2 shadow-[0_30px_60px_-30px_rgba(18,35,24,0.45)]">
            <Image
              src={SITE.congressPhoto}
              alt={
                locale === "bg"
                  ? "Теодора Бояджиева на конгрес по психология"
                  : "Teodora Boyadzhieva at a psychology congress"
              }
              fill
              sizes="(min-width: 1024px) 440px, 90vw"
              className="object-cover object-[50%_30%] transition-transform duration-[1.6s] ease-out hover:scale-[1.04]"
              quality={85}
            />
          </div>
          <div className="absolute -bottom-8 -right-4 max-w-[15rem] bg-forest-900 px-6 py-5 text-paper shadow-xl md:-right-10 leaf-shape-sm">
            <p className="font-display text-[1.7rem] leading-none text-honey-soft">{locale === "bg" ? "ДПБ № 1526" : "SPB no. 1526"}</p>
            <p className="mt-2 text-[0.78rem] leading-snug text-sage-200">
              {locale === "bg"
                ? "Член на Дружеството на психолозите в България"
                : "Member of the Society of Psychologists in Bulgaria"}
            </p>
          </div>
        </div>

        <div>
          <p className="eyebrow" data-reveal>
            {t.introEyebrow}
          </p>
          <h2 className="display-lg mt-5 text-forest-900" data-reveal style={delay(80)}>
            {t.introTitle}
          </h2>
          <p className="lead mt-7 max-w-2xl" data-reveal style={delay(160)}>
            {getDictionary(locale).about.subtitle}. {about.paragraphs[locale][0]}
          </p>
          <p className="mt-5 max-w-2xl text-[1.02rem] leading-relaxed text-ink-soft" data-reveal style={delay(220)}>
            {about.paragraphs[locale][1]}
          </p>
          <figure className="mt-10 border-l border-moss-400 pl-6" data-reveal style={delay(300)}>
            <blockquote className="font-display text-[1.6rem] italic leading-snug text-forest-800 md:text-[1.85rem]">
              {about.quote[locale]}
            </blockquote>
          </figure>
          <div className="mt-10" data-reveal style={delay(380)}>
            <VineLink href={href(locale, "about")} className="text-forest-800">
              {t.introCta}
            </VineLink>
          </div>
        </div>
      </div>
    </section>
  );
}
