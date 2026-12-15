import { LeafLink } from "@/components/ui/LeafButton";
import { Branch, FallingLeaves } from "@/components/ui/botanicals";
import { href, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatPhone, telHref } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { delay } from "@/lib/style";

/** Closing call to action with the phone number set large. */
export function CtaBand({ locale, settings }: { locale: Locale; settings: Settings }) {
  const t = getDictionary(locale);
  return (
    <section className="on-dark grain relative isolate overflow-hidden bg-forest-800 py-16 text-paper lg:py-20">
      <div className="absolute -right-[10%] top-[-30%] -z-10 h-[60vh] w-[60vh] animate-drift rounded-full bg-[radial-gradient(circle,rgba(231,207,156,0.22),transparent_62%)] blur-2xl" />
      <Branch className="pointer-events-none absolute -bottom-10 -left-20 -z-10 w-[36rem] max-w-none rotate-[8deg] text-forest-600/60" seed={21} leaves={20} />
      <FallingLeaves count={4} />
      <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
        <h2 className="display-lg" data-reveal>
          {t.home.ctaTitle.split(/(?<=[.!?])\s+/).map((sentence, i) => (
            <span key={i} className="lg:block">
              {i > 0 && " "}
              {sentence.split(" ").map((word, j) => (
                <span key={j}>
                  {j > 0 && " "}
                  {word.includes("-") ? <span className="whitespace-nowrap">{word}</span> : word}
                </span>
              ))}
            </span>
          ))}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[1.1rem] leading-relaxed text-sage-100" data-reveal style={delay(100)}>
          {t.home.ctaText}
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-8 sm:flex-row sm:gap-12" data-reveal style={delay(200)}>
          <LeafLink href={href(locale, "book")} variant="light">
            {t.nav.book}
          </LeafLink>
          <a href={telHref(settings.contact.phone)} className="group text-left">
            <span className="block text-[0.95rem] text-sage-200">{t.common.callUs}</span>
            <span className="mt-1 block font-display text-[2rem] leading-none text-paper transition-colors group-hover:text-honey-soft">
              {formatPhone(settings.contact.phone, locale)}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
