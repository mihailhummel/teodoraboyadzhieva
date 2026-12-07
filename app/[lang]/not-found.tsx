import type { Metadata } from "next";
import Link from "next/link";
import { LeafLink } from "@/components/ui/LeafButton";
import { Canopy, FallingLeaves, Fern } from "@/components/ui/botanicals";
import { lang as rootLang } from "next/root-params";
import { href, isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const value = await rootLang();
  const locale: Locale = isLocale(value) ? value : "bg";
  return { title: getDictionary(locale).notFound.title, robots: { index: false, follow: true } };
}

/* not-found.tsx receives no params; the locale comes from the root param. */
export default async function NotFound() {
  const value = await rootLang();
  const locale: Locale = isLocale(value) ? value : "bg";
  const other: Locale = locale === "bg" ? "en" : "bg";
  const t = getDictionary(locale);
  const alt = getDictionary(other);
  const links = [
    { href: href(locale, "services"), label: t.nav.services },
    { href: href(locale, "about"), label: t.nav.about },
    { href: href(locale, "articles"), label: t.nav.articles },
    { href: href(locale, "contact"), label: t.nav.contact },
  ];
  return (
    <section className="on-dark grain relative isolate flex min-h-[90svh] items-center overflow-hidden bg-forest-900 text-paper">
      <Canopy className="pointer-events-none absolute -top-10 left-0 -z-10 h-[130%] w-full animate-sway opacity-30" />
      <FallingLeaves count={6} />
      <Fern className="pointer-events-none absolute -right-10 bottom-0 -z-10 h-[80%] w-auto text-sage-300/15" />
      <div className="mx-auto w-full max-w-5xl px-5 py-40 sm:px-8">
        <p className="eyebrow">404</p>
        <h1 className="display-lg mt-6 max-w-3xl">{t.notFound.title}</h1>
        <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-sage-200">{t.notFound.text}</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <LeafLink href={href(locale, "home")} variant="light">
            {t.notFound.home}
          </LeafLink>
          <Link href={href(other, "home")} className="vine-link text-paper" lang={other}>
            {alt.notFound.home} ({other === "en" ? "English" : "Български"})
          </Link>
        </div>
        <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-3">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="font-display text-[1.5rem] text-sage-200 transition-colors hover:text-honey-soft">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
