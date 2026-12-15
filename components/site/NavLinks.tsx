"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { switchLocalePath, type Locale } from "@/lib/i18n/config";

export type NavItem = { href: string; label: string; children?: Array<{ href: string; label: string }> };

function isActive(current: string | null, href: string) {
  if (!current) return false;
  if (href === "/" || href === "/en") return current === href;
  return current === href || current.startsWith(`${href}/`);
}

function Chevron({ open, className = "" }: { open: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 10 6" className={`transition-transform duration-300 ${open ? "rotate-180" : ""} ${className}`} aria-hidden="true">
      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/** Services menu in the header: opens on click only, closes on outside click, Escape or choosing a link. */
function NavDropdown({ item, active, allLabel, allHref }: { item: NavItem; active: boolean; allLabel: string; allHref: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <li ref={ref} className="relative">
      <button
        type="button"
        className="nav-link inline-flex items-center gap-1.5"
        data-active={active || open ? "true" : undefined}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {item.label}
        <Chevron open={open} className="h-1.5 w-2.5" />
      </button>
      <div
        id={id}
        className={`absolute left-1/2 top-full z-50 w-[40rem] -translate-x-1/2 whitespace-normal pt-5 transition-[opacity,transform,visibility] duration-200 ${
          open ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
        }`}
      >
        <div className="leaf-shape-sm grid grid-cols-2 gap-x-8 gap-y-1 bg-paper p-7 text-forest-900 shadow-[0_30px_60px_-20px_rgba(17,48,26,0.35)] ring-1 ring-forest-900/10">
          {item.children?.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              onClick={() => setOpen(false)}
              className="group/item flex items-center gap-3 py-2 font-display text-[1.15rem] leading-tight transition-colors hover:text-moss-500"
            >
              <span className="h-px w-0 shrink-0 bg-current transition-all duration-300 group-hover/item:w-4" aria-hidden="true" />
              {child.label}
            </Link>
          ))}
          <Link href={allHref} onClick={() => setOpen(false)} className="vine-link col-span-2 mt-3 border-t border-forest-900/10 pt-4 text-[0.95rem] text-forest-700">
            {allLabel}
          </Link>
        </div>
      </div>
    </li>
  );
}

export function DesktopNavBase({ items, current, allLabel, allHref }: { items: NavItem[]; current: string | null; allLabel: string; allHref: string }) {
  return (
    <ul className="hidden items-center gap-8 whitespace-nowrap xl:flex 2xl:gap-10">
      {items.map((item) =>
        item.children ? (
          <NavDropdown key={item.href} item={item} active={isActive(current, item.href)} allLabel={allLabel} allHref={allHref} />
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

/** Mobile menu group: the services list stays closed until the label is tapped. */
export function MobileNavGroup({ item, allLabel, allHref, style }: { item: NavItem; allLabel: string; allHref: string; style?: CSSProperties }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        className="mobile-link flex w-full items-center gap-4 py-1.5 text-left font-display text-[2.4rem] leading-tight"
        style={style}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {item.label}
        <Chevron open={open} className="mt-2 h-2.5 w-4 opacity-70" />
      </button>
      <div id={id} className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <ul className="overflow-hidden border-l border-sage-300/25 pl-4" inert={!open}>
          {item.children?.map((c, i) => (
            <li key={c.href} className={i === 0 ? "pt-1" : ""}>
              <Link href={c.href} className="block py-1.5 text-[1.02rem] text-sage-200">
                {c.label}
              </Link>
            </li>
          ))}
          <li className="pb-3">
            <Link href={allHref} className="block py-1.5 text-[1.02rem] font-semibold text-paper">
              {allLabel}
            </Link>
          </li>
        </ul>
      </div>
    </>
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
