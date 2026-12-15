import Image from "next/image";
import { LeafAnchor } from "@/components/ui/LeafButton";
import { Branch, FallingLeaves, Fern } from "@/components/ui/botanicals";
import { Marquee } from "@/components/home/Marquee";
import { about } from "@/lib/content/about";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatPhone, telHref } from "@/lib/format";
import { SITE } from "@/lib/site";
import { delay } from "@/lib/style";

/** Slowly turning seal with the logo in the middle. */
function Seal({ text }: { text: string }) {
  return (
    <div className="relative grid h-[8.5rem] w-[8.5rem] place-items-center rounded-full bg-paper shadow-[0_18px_40px_-18px_rgba(28,67,38,0.45)]">
      <svg viewBox="0 0 160 160" className="spin-slow absolute inset-0 h-full w-full text-forest-800" aria-hidden="true" focusable="false">
        <defs>
          <path id="seal-ring" d="M80 80 m -60 0 a 60 60 0 1 1 120 0 a 60 60 0 1 1 -120 0" />
        </defs>
        <text fill="currentColor" style={{ fontSize: 12.2, letterSpacing: "0.2em", fontWeight: 600, textTransform: "uppercase" }}>
          <textPath href="#seal-ring" textLength="372">
            {text}
          </textPath>
        </text>
      </svg>
      <Image src={SITE.logo} alt="" width={309} height={364} className="relative h-14 w-auto" sizes="56px" />
    </div>
  );
}

export function Hero({ locale, phone }: { locale: Locale; phone: string }) {
  const t = getDictionary(locale).home;
  const sealText = locale === "bg" ? "психолог · психотерапевт · хипнотерапевт · " : "psychologist · psychotherapist · hypnotherapist · ";

  return (
    <section
      data-hero="light"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-paper lg:h-[100svh] lg:min-h-[40rem] lg:max-h-[60rem]"
    >
      {/* Soft light behind the portrait */}
      <div className="absolute -right-[12%] -top-[18%] -z-10 h-[80vh] w-[80vh] rounded-full bg-[radial-gradient(circle,rgba(182,205,163,0.55),transparent_64%)]" />
      <div className="absolute -bottom-[30%] left-[-12%] -z-10 h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(231,207,156,0.35),transparent_66%)]" />
      <FallingLeaves count={8} />

      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-5 pb-14 pt-28 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:pb-10 lg:pt-24">
        <div className="max-w-2xl">
          <div className="flex items-start justify-between gap-4">
          <h1 className="text-forest-900">
            <span className="rise block text-[clamp(2.2rem,10.5vw,2.9rem)] lg:text-[clamp(2.9rem,5.4vw,5.1rem)] leading-[0.98] tracking-[-0.025em]" style={delay(120)}>
              {SITE.name[locale]}
            </span>
            <span className="rise mt-5 block text-[clamp(1.25rem,1.75vw,1.7rem)] leading-snug text-moss-500" style={delay(260)}>
              {t.eyebrow}
            </span>
          </h1>
          {/* Phones: a small portrait beside the name, so the hero fits one screen */}
          <div className="rise relative mt-2 w-[clamp(6.5rem,27vw,9.5rem)] shrink-0 lg:hidden" style={delay(200)}>
            <div className="leaf-shape absolute inset-0 translate-x-2 translate-y-2 rotate-[4deg] bg-forest-800" aria-hidden="true" />
            <div className="leaf-shape relative aspect-[4/5] overflow-hidden bg-paper-2 shadow-[0_20px_40px_-22px_rgba(17,48,26,0.6)]">
              <Image
                src={SITE.portrait}
                alt={locale === "bg" ? "Психолог Теодора Бояджиева" : "Psychologist Teodora Boyadzhieva"}
                fill
                preload
                sizes="(min-width: 1024px) 1px, 160px"
                className="object-cover object-[50%_22%]"
                quality={85}
              />
            </div>
          </div>
          </div>
          <p className="rise mt-6 max-w-[34rem] text-[1.08rem] leading-relaxed text-ink-soft lg:text-[1.15rem]" style={delay(400)}>
            {t.lead}
          </p>
          <div className="rise mt-9 flex flex-wrap items-center gap-x-9 gap-y-6" style={delay(540)}>
            <LeafAnchor href="#booking">{t.ctaPrimary}</LeafAnchor>
            <a href={telHref(phone)} className="group block">
              <span className="block text-[0.9rem] text-muted">{locale === "bg" ? "или се обадете" : "or call"}</span>
              <span className="block font-display text-[1.4rem] leading-tight text-forest-900 transition-colors group-hover:text-moss-500">
                {formatPhone(phone, locale)}
              </span>
            </a>
          </div>
        </div>

        <div className="rise relative mx-auto w-[min(78vw,22rem)] max-lg:hidden lg:mr-6 lg:w-auto" style={delay(300)}>
          <div className="relative aspect-[4/5] lg:h-[min(60svh,34rem)]">
            {/* Green leaf panel tilted behind the photo */}
            <div className="leaf-shape-lg absolute inset-0 translate-x-5 translate-y-4 rotate-[4deg] overflow-hidden bg-forest-800" aria-hidden="true">
              <Fern className="absolute -right-8 bottom-0 h-[95%] w-auto text-sage-300/25" seed={21} />
            </div>
            <div className="leaf-shape-lg relative h-full w-full overflow-hidden bg-paper-2 shadow-[0_34px_70px_-34px_rgba(17,48,26,0.6)]">
              <Image
                src={SITE.portrait}
                alt={locale === "bg" ? "Психолог Теодора Бояджиева" : "Psychologist Teodora Boyadzhieva"}
                fill
                preload
                sizes="(min-width: 1024px) 440px, 1px"
                className="object-cover object-[50%_22%]"
                quality={85}
              />
            </div>
            <Branch className="pointer-events-none absolute -left-16 -top-12 w-52 rotate-[-23deg] text-moss-400/45 lg:-left-20 lg:w-60" seed={9} />
            <div className="absolute -bottom-6 -left-8 lg:-left-16 lg:bottom-10">
              <Seal text={sealText} />
            </div>
          </div>
        </div>
      </div>

      <Marquee items={about.methods.map((m) => m.short ?? m[locale])} label={getDictionary(locale).about.methodsTitle} />
    </section>
  );
}
