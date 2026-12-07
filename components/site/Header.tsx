import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { HeaderShell } from "./HeaderShell";
import { DesktopNavBase, DesktopNavLive, LangSwitchBase, LangSwitchLive, type NavItem } from "./NavLinks";
import { LeafLink } from "@/components/ui/LeafButton";
import { Fern } from "@/components/ui/botanicals";
import { href, serviceHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { services } from "@/lib/content/services";
import { SITE } from "@/lib/site";
import { formatPhone, telHref } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { delay } from "@/lib/style";

export function Logo({ locale, onDark = true }: { locale: Locale; onDark?: boolean }) {
  return (
    <Link href={href(locale, "home")} className="group flex shrink-0 items-center gap-3" aria-label={SITE.brand[locale]}>
      <Image
        src={SITE.logo}
        alt=""
        width={309}
        height={364}
        preload
        className="h-11 w-auto transition-transform duration-700 group-hover:rotate-[-4deg] md:h-12"
        sizes="48px"
      />
      <span className="leading-none">
        <span className={`block font-display text-[1.32rem] font-semibold tracking-tight md:text-[1.45rem] ${onDark ? "" : "text-forest-900"}`}>
          {SITE.name[locale]}
        </span>
        <span className="mt-1 block text-[0.62rem] font-semibold uppercase tracking-[0.24em] opacity-70">
          {locale === "bg" ? "Психолог в Шумен" : "Psychologist in Shumen"}
        </span>
      </span>
    </Link>
  );
}

export function Header({ locale, settings }: { locale: Locale; settings: Settings }) {
  const t = getDictionary(locale);
  const serviceChildren = services.map((s) => ({ href: serviceHref(locale, s.id), label: s.menuTitle[locale] }));
  const items: NavItem[] = [
    { href: href(locale, "about"), label: t.nav.about },
    { href: href(locale, "services"), label: t.nav.services, children: serviceChildren },
    { href: href(locale, "articles"), label: t.nav.articles },
    { href: href(locale, "faq"), label: t.nav.faq },
    { href: href(locale, "contact"), label: t.nav.contact },
  ];
  const langFallback = { bg: href("bg", "home"), en: href("en", "home") };
  const navProps = { items, allLabel: t.nav.allServices, allHref: href(locale, "services") };

  const mobileMenu = (
    <div className="grain relative min-h-full px-6 pb-12 pt-28">
      <Fern className="pointer-events-none absolute -right-10 top-24 h-[70vh] w-auto text-sage-300/20" />
      <nav aria-label={t.nav.menu} className="relative">
        <ul className="space-y-1">
          {[{ href: href(locale, "home"), label: t.nav.home }, ...items].map((item, i) => (
            <li key={item.href} className="overflow-hidden">
              <Link href={item.href} className="mobile-link block py-1.5 font-display text-[2.4rem] leading-tight" style={delay(80 + i * 60)}>
                {item.label}
              </Link>
              {item.children && (
                <ul className="mb-3 mt-1 grid grid-cols-1 gap-x-4 border-l border-sage-300/25 pl-4 sm:grid-cols-2">
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} className="block py-1.5 text-[0.98rem] text-sage-200">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="relative mt-10 flex flex-wrap items-center gap-6">
        <LeafLink href={href(locale, "book")} variant="light">
          {t.nav.book}
        </LeafLink>
        <Suspense fallback={<LangSwitchBase locale={locale} targets={langFallback} label={t.nav.language} />}>
          <LangSwitchLive locale={locale} label={t.nav.language} fallback={langFallback} />
        </Suspense>
      </div>
      <div className="relative mt-10 space-y-1 text-sm text-sage-200">
        <a href={telHref(settings.contact.phone)} className="block text-lg text-paper">
          {formatPhone(settings.contact.phone, locale)}
        </a>
        <a href={`mailto:${settings.contact.email}`} className="block">
          {settings.contact.email}
        </a>
        <p>
          {settings.contact.street[locale]}, {settings.contact.city[locale]}
        </p>
      </div>
    </div>
  );

  return (
    <HeaderShell mobileMenu={mobileMenu} labels={{ menu: t.nav.menu, close: t.nav.close }}>
      <Logo locale={locale} />
      <nav aria-label={locale === "bg" ? "Основна навигация" : "Main navigation"} className="ml-auto hidden xl:block">
        <Suspense fallback={<DesktopNavBase {...navProps} current={null} />}>
          <DesktopNavLive {...navProps} />
        </Suspense>
      </nav>
      <div className="hidden items-center gap-6 xl:flex">
        <Suspense fallback={<LangSwitchBase locale={locale} targets={langFallback} label={t.nav.language} />}>
          <LangSwitchLive locale={locale} label={t.nav.language} fallback={langFallback} />
        </Suspense>
        <LeafLink href={href(locale, "book")} size="sm" className="header-cta">
          {t.nav.book}
        </LeafLink>
      </div>
    </HeaderShell>
  );
}
