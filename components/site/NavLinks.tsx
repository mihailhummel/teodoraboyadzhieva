"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { switchLocalePath, type Locale } from "@/lib/i18n/config";

export type NavItem = { href: string; label: string; children?: Array<{ href: string; label: string }> };

function isActive(current: string | null, href: string) {
  if (!current) return false;
  if (href === "/" || href === "/en") return current === href;
  return current === href || current.startsWith(`${href}/`);
}

export function DesktopNavBase({ items, current, allLabel, allHref }: { items: NavItem[]; current: string | null; allLabel: string; allHref: string }) {
  return (
    <ul className="hidden items-center gap-8 whitespace-nowrap xl:flex 2xl:gap-10">
      {items.map((item) =>
        item.children ? (
          <li key={item.href} className="group relative">
            <Link href={item.href} className="nav-link inline-flex items-center gap-1.5" aria-current={isActive(current, item.href) ? "page" : undefined} aria-haspopup="true">
              {item.label}
              <svg viewBox="0 0 10 6" className="h-1.5 w-2.5 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true">
                <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </Link>
            <div className="invisible absolute left-1/2 top-full z-50 w-[34rem] -translate-x-1/2 translate-y-3 pt-5 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="leaf-shape-sm grid grid-cols-2 gap-x-6 gap-y-1 bg-paper p-6 text-forest-900 shadow-[0_30px_60px_-20px_rgba(17,48,26,0.35)] ring-1 ring-forest-900/5">
                {item.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    className="group/item flex items-center gap-3 py-2 font-display text-[1.2rem] leading-tight transition-colors hover:text-moss-500"
                  >
                    <span className="h-px w-0 bg-current transition-all duration-300 group-hover/item:w-4" aria-hidden="true" />
                    {child.label}
                  </Link>
                ))}
                <Link href={allHref} className="vine-link col-span-2 mt-3 border-t border-forest-900/10 pt-4 text-[0.95rem] text-forest-700">
                  {allLabel}
                </Link>
              </div>
            </div>
          </li>
        ) : (
          <li key={item.href}>
            <Link href={item.href} className="nav-link" aria-current={isActive(current, item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          </li>
        ),
      )}
    </ul>
  );
}

/**
 * Pages are served through a rewrite (Bulgarian slugs), so the server-side pathname differs
 * from the browser URL. The pathname is applied after mount to avoid hydration mismatches.
 */
function useClientPathname(): string | null {
  const pathname = usePathname();
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    setCurrent(window.location.pathname);
  }, [pathname]);
  return current;
}

export function DesktopNavLive(props: { items: NavItem[]; allLabel: string; allHref: string }) {
  const current = useClientPathname();
  return <DesktopNavBase {...props} current={current} />;
}

export function LangSwitchBase({ locale, targets, label }: { locale: Locale; targets: Record<Locale, string>; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[0.88rem] font-semibold tracking-[0.06em]" role="group" aria-label={label}>
      {(["bg", "en"] as Locale[]).map((l, i) => (
        <span key={l} className="flex items-center gap-1.5">
          {i > 0 && <span className="h-3 w-px bg-current opacity-30" aria-hidden="true" />}
          {l === locale ? (
            <span aria-current="true" className="opacity-100">
              {l.toUpperCase()}
            </span>
          ) : (
            <Link href={targets[l]} hrefLang={l} lang={l} className="opacity-55 transition-opacity hover:opacity-100">
              {l.toUpperCase()}
            </Link>
          )}
        </span>
      ))}
    </div>
  );
}

export function LangSwitchLive({ locale, label, fallback }: { locale: Locale; label: string; fallback: Record<Locale, string> }) {
  const current = useClientPathname();
  const targets = current ? { bg: switchLocalePath(current, "bg"), en: switchLocalePath(current, "en") } : fallback;
  return <LangSwitchBase locale={locale} targets={targets} label={label} />;
}
