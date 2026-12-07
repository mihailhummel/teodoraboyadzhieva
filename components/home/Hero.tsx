import Image from "next/image";
import { LeafAnchor } from "@/components/ui/LeafButton";
import { Canopy, FallingLeaves, Fern } from "@/components/ui/botanicals";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { SITE } from "@/lib/site";
import { delay } from "@/lib/style";

export function Hero({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).home;
  return (
    <section className="on-dark grain relative isolate flex min-h-[100svh] items-center overflow-hidden bg-forest-900 text-paper">
      {/* Light through the canopy */}
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(160deg,#0d1912_0%,#163020_48%,#1d3a28_100%)]" />
      <div className="absolute -left-[10%] -top-[20%] -z-10 h-[75vh] w-[75vh] animate-drift rounded-full bg-[radial-gradient(circle,rgba(231,207,156,0.30),transparent_62%)] blur-2xl" />
      <div className="absolute -right-[5%] top-[30%] -z-10 h-[60vh] w-[60vh] animate-drift-slow rounded-full bg-[radial-gradient(circle,rgba(125,154,105,0.35),transparent_65%)] blur-2xl" />
      <div className="absolute bottom-[-25%] left-[30%] -z-10 h-[55vh] w-[55vh] animate-drift rounded-full bg-[radial-gradient(circle,rgba(209,169,94,0.16),transparent_60%)] blur-3xl [animation-delay:-8s]" />
      <Canopy className="pointer-events-none absolute -top-16 left-0 -z-10 h-[125%] w-full origin-top animate-sway opacity-45" />
      <FallingLeaves count={7} />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-24 pt-32 sm:px-8 md:pt-40 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10 lg:pb-28">
        <div>
          <p className="eyebrow rise" style={delay(100)}>
            {t.eyebrow}
          </p>
          <h1 className="display-xl mt-7">
            <span className="rise block" style={delay(200)}>
              {t.titleA}
            </span>
            <span className="rise block italic text-honey-soft" style={delay(340)}>
              {t.titleB}
            </span>
            <span className="sr-only">
              {locale === "bg" ? ". Психолог и психотерапевт в Шумен, Теодора Бояджиева" : ". Psychologist and psychotherapist in Shumen, Teodora Boyadzhieva"}
            </span>
          </h1>
          <p className="rise mt-8 max-w-xl text-[1.08rem] leading-relaxed text-sage-200 md:text-[1.2rem]" style={delay(480)}>
            {t.lead}
          </p>
          <div className="rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-5" style={delay(600)}>
            <LeafAnchor href="#booking" variant="light">
              {t.ctaPrimary}
            </LeafAnchor>
            <a href="#help" className="vine-link text-paper">
              {t.ctaSecondary}
            </a>
          </div>
          <ul className="rise mt-14 flex flex-wrap gap-x-8 gap-y-3 text-[0.78rem] font-medium uppercase tracking-[0.14em] text-sage-300" style={delay(740)}>
            {t.facts.map((f) => (
              <li key={f} className="flex items-center gap-3">
                <span className="block h-2 w-2 shrink-0 rounded-[0_70%_0_70%] bg-honey/70" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[26rem] lg:mr-0">
          <Fern className="pointer-events-none absolute -left-24 bottom-[-6%] hidden h-[85%] w-auto text-sage-300/45 md:block" />
          <div className="rise relative" style={delay(300)}>
            <div className="arch absolute inset-0 translate-x-4 translate-y-4 border border-sage-300/35" aria-hidden="true" />
            <div className="arch relative aspect-[4/5] overflow-hidden bg-forest-800 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
              <Image
                src={SITE.portrait}
                alt={locale === "bg" ? "Психолог Теодора Бояджиева" : "Psychologist Teodora Boyadzhieva"}
                fill
                preload
                sizes="(min-width: 1024px) 420px, 80vw"
                className="object-cover object-[50%_20%]"
                quality={85}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(13,25,18,0.55))]" />
            </div>
            <p className="mt-8 text-center text-xs uppercase tracking-[0.26em] text-sage-300">
              {SITE.name[locale]}
              <span className="mx-3 inline-block h-px w-6 translate-y-[-3px] bg-sage-300/50 align-middle" aria-hidden="true" />
              {SITE.city[locale]}
            </p>
          </div>
        </div>
      </div>

      <a
        href="#intro"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[0.65rem] uppercase tracking-[0.3em] text-sage-300 md:flex"
        aria-label={locale === "bg" ? "Надолу" : "Scroll down"}
      >
        <span className="relative block h-12 w-px overflow-hidden bg-sage-300/20">
          <span className="absolute inset-0 bg-sage-300 [animation:scroll-cue_2.6s_ease-in-out_infinite]" />
        </span>
      </a>
    </section>
  );
}
