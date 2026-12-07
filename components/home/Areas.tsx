"use client";

import Link from "next/link";
import { useId, useState } from "react";

export type AreaItem = { title: string; text: string; href: string; linkLabel: string };

/** Editorial accordion of help areas. One item open at a time. */
export function Areas({ items }: { items: AreaItem[] }) {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <ul className="border-t border-forest-900/15">
      {items.map((item, i) => {
        const isOpen = open === i;
        const panelId = `${base}-panel-${i}`;
        return (
          <li key={item.title} className="border-b border-forest-900/15">
            <h3>
              <button
                type="button"
                className="group flex w-full items-center gap-5 py-4 text-left md:py-[1.05rem]"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : i)}
                onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setOpen(i)}
              >
                <span
                  className={`h-px shrink-0 bg-moss-500 transition-all duration-500 ${isOpen ? "w-10" : "w-4 group-hover:w-7"}`}
                  aria-hidden="true"
                />
                <span
                  className={`flex-1 font-display text-[1.35rem] leading-tight transition-colors duration-300 md:text-[1.6rem] ${
                    isOpen ? "text-forest-900" : "text-forest-900/75 group-hover:text-forest-900"
                  }`}
                >
                  {item.title}
                </span>
                <span className="relative h-4 w-4 shrink-0" aria-hidden="true">
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-forest-900/60" />
                  <span
                    className={`absolute left-1/2 top-0 h-4 w-px bg-forest-900/60 transition-transform duration-500 ${isOpen ? "scale-y-0" : ""}`}
                  />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">
                <div className="pb-6 pl-9 pr-4 md:pl-[3.75rem]">
                  <p className="max-w-xl text-[1.05rem] leading-relaxed text-ink-soft">{item.text}</p>
                  <Link href={item.href} className="vine-link mt-3 text-[0.95rem] text-forest-700" tabIndex={isOpen ? 0 : -1}>
                    {item.linkLabel}
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
