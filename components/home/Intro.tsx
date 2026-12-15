import Image from "next/image";
import { VineLink } from "@/components/ui/LeafButton";
import { Branch, TreeRings } from "@/components/ui/botanicals";
import { about } from "@/lib/content/about";
import { href, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { SITE } from "@/lib/site";
import { delay } from "@/lib/style";

/** Short introduction with the congress photo framed as a leaf. */
export function Intro({ locale }: { locale: Locale }) {
  const d = getDictionary(locale);
  const t = d.home;
  return (
    <section id="intro" className="relative overflow-hidden bg-paper py-16 lg:py-20">
      <TreeRings className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] text-forest-900/[0.06]" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="relative mx-auto w-[min(80vw,21rem)] lg:mx-0 lg:ml-10 lg:w-auto" data-reveal="left">
          <Branch className="pointer-events-none absolute -left-16 -top-14 w-64 rotate-[-18deg] text-moss-400/30" seed={9} />
          <div className="leaf-shape relative aspect-[4/5] overflow-hidden bg-paper-2 shadow-[0_30px_60px_-30px_rgba(28,67,38,0.45)] lg:h-[min(62svh,31rem)]">
            <Image
              src={SITE.congressPhoto}
              alt={locale === "bg" ? "Теодора Бояджиева на конгрес по психология" : "Teodora Boyadzhieva at a psychology congress"}
              fill
              sizes="(min-width: 1024px) 400px, 80vw"
              className="object-cover object-[50%_30%] transition-transform duration-[1.6s] ease-out hover:scale-[1.04]"
              quality={85}
            />
          </div>
          <div className="leaf-shape-sm absolute -bottom-6 -right-4 max-w-[15rem] bg-forest-800 px-6 py-4 text-paper shadow-xl md:-right-10">
            <p className="font-display text-[1.6rem] leading-none text-honey-soft">{locale === "bg" ? "ДПБ № 1526" : "SPB no. 1526"}</p>
            <p className="mt-2 text-[0.9rem] leading-snug text-sage-100">
              {locale === "bg" ? "Член на Дружеството на психолозите в България" : "Member of the Society of Psychologists in Bulgaria"}
            </p>
          </div>
        </div>

        <div>
          <h2 className="display-lg text-forest-900" data-reveal>
            {t.titleA} {t.titleB}
          </h2>
          <p className="lead mt-6 max-w-2xl" data-reveal style={delay(100)}>
            {d.about.subtitle}. {about.paragraphs[locale][0]}
          </p>
          <figure className="mt-8 border-l-2 border-moss-400 pl-6" data-reveal style={delay(200)}>
            <blockquote className="max-w-2xl font-display text-[1.35rem] leading-snug text-forest-800 md:text-[1.5rem]">
              {about.highlight[locale]}
            </blockquote>
          </figure>
          <div className="mt-9" data-reveal style={delay(300)}>
            <VineLink href={href(locale, "about")} className="text-forest-800">
              {t.introCta}
            </VineLink>
          </div>
        </div>
      </div>
    </section>
  );
}
