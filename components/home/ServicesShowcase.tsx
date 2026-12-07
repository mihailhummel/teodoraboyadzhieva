"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type ShowcaseItem = { id: string; href: string; title: string; text: string; image: string; imageAlt: string };

/**
 * Desktop: an editorial list whose hovered row opens its summary and swaps the photo beside it.
 * Mobile: a horizontal, swipeable strip of cards.
 */
export function ServicesShowcase({ items, moreLabel }: { items: ShowcaseItem[]; moreLabel: string }) {
  const [active, setActive] = useState(0);

  return (
    <>
      {/* Desktop */}
      <div className="hidden items-start gap-16 lg:grid lg:grid-cols-[0.85fr_1.15fr]">
        <div className="leaf-shape-lg relative h-[min(54svh,29rem)] overflow-hidden bg-forest-800 shadow-[0_30px_60px_-34px_rgba(17,48,26,0.55)]">
          {items.map((item, i) => (
            <Image
              key={item.id}
              src={item.image}
              alt={i === active ? item.imageAlt : ""}
              fill
              sizes="(min-width: 1280px) 520px, 40vw"
              quality={75}
              className={`object-cover transition-[opacity,transform] duration-[900ms] ease-out ${
                i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
              }`}
            />
          ))}
        </div>
        <ul className="border-t border-forest-900/15">
          {items.map((item, i) => {
            const on = i === active;
            return (
              <li key={item.id} className="border-b border-forest-900/15">
                <Link
                  href={item.href}
                  className="group flex items-start gap-5 py-2.5"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span
                    className={`mt-[0.95rem] block h-px shrink-0 bg-moss-500 transition-all duration-500 ${on ? "w-10" : "w-4 group-hover:w-7"}`}
                    aria-hidden="true"
                  />
                  <span className="flex-1">
                    <span
                      className={`block font-display text-[1.5rem] leading-tight transition-colors duration-300 ${
                        on ? "text-forest-900" : "text-forest-900/70"
                      }`}
                    >
                      {item.title}
                    </span>
                    <span
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                        on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <span className="overflow-hidden">
                        <span className="block max-w-xl pb-1 pt-1.5 text-[1.02rem] leading-relaxed text-ink-soft">{item.text}</span>
                      </span>
                    </span>
                  </span>
                </Link>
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
