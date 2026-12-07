import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Canopy, FallingLeaves } from "./botanicals";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { delay } from "@/lib/style";

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items, dark = true }: { items: Crumb[]; dark?: boolean }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-[0.78rem] tracking-wide ${dark ? "text-sage-300" : "text-muted"}`}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((item, i) => (
            <li key={item.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true" className="inline-block h-px w-4 bg-current opacity-50" />}
              {i < items.length - 1 ? (
                <Link href={item.path} className="transition-opacity hover:opacity-100 opacity-80">
                  {item.name}
                </Link>
              ) : (
                <span aria-current="page" className="opacity-100">
                  {item.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(items)} />
    </>
  );
}

/** Dark forest header for inner pages, optionally with a background photo. */
export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs,
  image,
  imageAlt = "",
  children,
  compact = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  crumbs?: Crumb[];
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="on-dark grain relative isolate overflow-hidden bg-forest-900 text-paper">
      {image && (
        <Image
          src={image}
          alt={imageAlt}
          fill
          preload
          sizes="100vw"
          quality={75}
          className="-z-20 object-cover opacity-35 saturate-[0.8]"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_0%,rgba(209,169,94,0.18),transparent_55%),linear-gradient(180deg,rgba(13,25,18,0.55),rgba(18,35,24,0.92))]" />
      <Canopy className="pointer-events-none absolute -top-10 left-0 -z-10 h-[130%] w-full animate-sway opacity-30" />
      <FallingLeaves count={4} />
      <div className={`mx-auto max-w-7xl px-5 sm:px-8 ${compact ? "pb-14 pt-36 md:pb-20 md:pt-44" : "pb-20 pt-40 md:pb-28 md:pt-52"}`}>
        {crumbs && (
          <div className="rise mb-8" style={delay(50)}>
            <Breadcrumbs items={crumbs} />
          </div>
        )}
        {eyebrow && (
          <p className="eyebrow rise" style={delay(120)}>
            {eyebrow}
          </p>
        )}
        <h1 className="display-lg rise mt-5 max-w-4xl" style={delay(220)}>
          {title}
        </h1>
        {lead && (
          <p className="rise mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-sage-200 md:text-[1.18rem]" style={delay(340)}>
            {lead}
          </p>
        )}
        {children && (
          <div className="rise mt-9" style={delay(440)}>
            {children}
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sage-300/30 to-transparent" />
    </section>
  );
}
