"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";

export type ShowcaseItem = { id: string; href: string; title: string; text: string; image: string; imageAlt: string };

/**
 * Desktop: an editorial list; clicking a row opens its summary and swaps the photo beside it.
 * Mobile: a horizontal, swipeable strip of cards.
 */
export function ServicesShowcase({ items, moreLabel }: { items: ShowcaseItem[]; moreLabel: string }) {
  const [open, setOpen] = useState(-1);
  const [shown, setShown] = useState(0);
  const base = useId();

  return (
    <>
      {/* Desktop */}
      <div className="hidden items-start gap-16 lg:grid lg:grid-cols-[0.85fr_1.15fr]">
        <div className="leaf-shape-lg relative h-[min(54svh,29rem)] overflow-hidden bg-forest-800 shadow-[0_30px_60px_-34px_rgba(17,48,26,0.55)]">
          {items.map((item, i) => (
            <Image
              key={item.id}
              src={item.image}
              alt={i === shown ? item.imageAlt : ""}
              fill
              sizes="(min-width: 1280px) 520px, 40vw"
              quality={75}
              className={`object-cover transition-[opacity,transform] duration-[900ms] ease-out ${
                i === shown ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
              }`}
            />
          ))}
        </div>
        <ul className="border-t border-forest-900/15">
          {items.map((item, i) => {
            const on = i === open;
            const panelId = `${base}-svc-${i}`;
            return (
              <li key={item.id} className="border-b border-forest-900/15">
                <h3>
                  <button
                    type="button"
                    className="group flex w-full items-center gap-5 py-3 text-left"
                    aria-expanded={on}
                    aria-controls={panelId}
                    onClick={() => {
                      setOpen(on ? -1 : i);
                      setShown(i);
                    }}
                  >
                    <span
                      className={`block h-px shrink-0 bg-moss-500 transition-all duration-500 ${on ? "w-10" : "w-4 group-hover:w-7"}`}
                      aria-hidden="true"
                    />
                    <span
                      className={`flex-1 font-display text-[1.5rem] leading-tight transition-colors duration-300 ${
                        on ? "text-forest-900" : "text-forest-900/75 group-hover:text-forest-900"
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="relative h-4 w-4 shrink-0" aria-hidden="true">
                      <span className="absolute left-0 top-1/2 h-px w-4 bg-forest-900/60" />
                      <span
                        className={`absolute left-1/2 top-0 h-4 w-px bg-forest-900/60 transition-transform duration-500 ${on ? "scale-y-0" : ""}`}
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                    on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-5 pl-[3.75rem] pr-8">
                      <p className="max-w-xl text-[1.05rem] leading-relaxed text-ink-soft">{item.text}</p>
                      <Link href={item.href} className="vine-link mt-3 text-[0.95rem] text-forest-700" tabIndex={on ? 0 : -1}>
                        {moreLabel}
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Mobile and tablet */}
      <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:hidden">
        {items.map((item) => (
          <li key={item.id} className="w-[78vw] max-w-[22rem] shrink-0 snap-start">
            <Link href={item.href} className="group block">
              <div className="leaf-shape relative aspect-[4/5] overflow-hidden bg-forest-800">
                <Image src={item.image} alt={item.imageAlt} fill sizes="78vw" quality={75} className="object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(17,48,26,0.75))]" />
                <p className="absolute inset-x-0 bottom-0 p-6 font-display text-[1.55rem] leading-tight text-paper">{item.title}</p>
              </div>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink-soft">{item.text}</p>
              <span className="vine-link mt-3 text-[0.95rem] text-forest-700">{moreLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
