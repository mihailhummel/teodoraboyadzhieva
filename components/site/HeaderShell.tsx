"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Client shell: scroll state, hide-on-scroll and the mobile menu. Content is rendered on the server. */
export function HeaderShell({
  children,
  mobileMenu,
  labels,
}: {
  children: ReactNode;
  mobileMenu: ReactNode;
  labels: { menu: string; close: string };
}) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Hide-on-scroll only on phones and tablets, where screen height is precious. On desktop the
    // header always stays.
    const desktop = window.matchMedia("(min-width: 1024px)");
    // Direction changes only count after this many pixels in one direction. Mouse wheels and
    // trackpads scroll in many tiny steps; reacting to each one made the header flicker.
    const THRESHOLD = 24;
    let isHidden = false;
    // The furthest point reached in the current direction (lowest while hidden, highest while shown).
    let anchor = window.scrollY;
    const apply = (next: boolean, y: number) => {
      isHidden = next;
      anchor = y;
      setHidden(next);
    };
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (desktop.matches || y < 420) {
        apply(false, y);
      } else if (isHidden) {
        anchor = Math.max(anchor, y);
        if (y < anchor - THRESHOLD) apply(false, y);
      } else {
        anchor = Math.min(anchor, y);
        if (y > anchor + THRESHOLD) apply(true, y);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    desktop.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      desktop.removeEventListener("change", onScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className="site-header fixed inset-x-0 top-0 z-50"
        data-scrolled={scrolled && !open ? "true" : "false"}
        data-hidden={hidden && !open ? "true" : "false"}
        data-menu={open ? "open" : "closed"}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-6 px-5 sm:px-8 md:h-20">
          {children}
          <button
            type="button"
            className="group relative ml-auto flex items-center gap-3 py-2 text-[0.95rem] font-semibold tracking-wide xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="max-[25rem]:sr-only">{open ? labels.close : labels.menu}</span>
            <span aria-hidden="true" className="relative block h-3 w-7">
              <span
                className={`absolute top-0 h-px bg-current transition-all duration-500 ${open ? "left-1 w-5 translate-y-1.5 rotate-45" : "left-0 w-7"}`}
              />
              <span
                className={`absolute bottom-0 h-px bg-current transition-all duration-500 ${open ? "right-1 w-5 -translate-y-1.5 -rotate-45" : "right-0 w-4"}`}
              />
            </span>
          </button>
        </div>
      </header>
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 overflow-y-auto overflow-x-hidden overscroll-contain bg-forest-900 text-paper transition-[opacity,visibility] duration-500 xl:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        data-open={open}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        {mobileMenu}
      </div>
    </>
  );
}
