"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type ShowcaseItem = { id: string; href: string; title: string; text: string; image: string; imageAlt: string };

/**
 * Desktop: an editorial list whose hovered row swaps the photo in a tall arch.
 * Mobile: a horizontal, swipeable strip of cards.
 */
export function ServicesShowcase({ items, moreLabel }: { items: ShowcaseItem[]; moreLabel: string }) {
  const [active, setActive] = useState(0);

  return (
    <>
      {/* Desktop */}
      <div className="hidden gap-16 lg:grid lg:grid-cols-[0.8fr_1.2fr]">
        <div className="relative">
          <div className="sticky top-28">
            <div className="arch relative aspect-[3/4] overflow-hidden bg-forest-800">
              {items.map((item, i) => (
                <Image
                  key={item.id}
                  src={item.image}
                  alt={i === active ? item.imageAlt : ""}
                  fill
                  sizes="(min-width: 1280px) 460px, 38vw"
                  quality={75}
                  className={`object-cover transition-[opacity,transform] duration-[900ms] ease-out ${
                    i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(13,25,18,0.6))]" />
              <p className="absolute inset-x-0 bottom-8 px-8 text-center font-display text-[1.6rem] italic leading-tight text-paper">
                {items[active]?.title}
              </p>
            </div>
          </div>
        </div>
        <ul className="border-t border-forest-900/15">
          {items.map((item, i) => (
            <li key={item.id} className="border-b border-forest-900/15">
              <Link
                href={item.href}
                className="group grid grid-cols-[1fr_auto] items-start gap-8 py-7"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span>
                  <span
                    className={`block font-display text-[2rem] leading-tight transition-[color,transform] duration-500 ${
                      i === active ? "translate-x-3 text-forest-900" : "text-forest-900/60"
                    }`}
                  >
                    {item.title}
                  </span>
                  <span
                    className={`mt-2 block max-w-xl text-[0.98rem] leading-relaxed text-ink-soft transition-[opacity,transform] duration-500 ${
                      i === active ? "translate-x-3 opacity-100" : "opacity-60"
                    }`}
                  >
                    {item.text}
                  </span>
                </span>
                <span
                  className={`mt-4 block h-px bg-forest-900 transition-all duration-500 ${i === active ? "w-12 opacity-100" : "w-5 opacity-30"}`}
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile and tablet */}
      <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:hidden">
        {items.map((item) => (
          <li key={item.id} className="w-[78vw] max-w-[22rem] shrink-0 snap-start">
            <Link href={item.href} className="group block">
              <div className="leaf-shape relative aspect-[4/5] overflow-hidden bg-forest-800">
                <Image src={item.image} alt={item.imageAlt} fill sizes="78vw" quality={75} className="object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(13,25,18,0.75))]" />
                <p className="absolute inset-x-0 bottom-0 p-6 font-display text-[1.65rem] leading-tight text-paper">{item.title}</p>
              </div>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-soft">{item.text}</p>
              <span className="vine-link mt-3 text-sm text-forest-700">{moreLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
