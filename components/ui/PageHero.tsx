import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Branch, FallingLeaves } from "./botanicals";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { delay } from "@/lib/style";

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items, dark = true }: { items: Crumb[]; dark?: boolean }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-[0.92rem] ${dark ? "text-sage-200" : "text-muted"}`}>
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

/** Light header for inner pages, with an optional photo framed as a leaf. */
export function PageHero({
  title,
  lead,
  crumbs,
  image,
  imageAlt = "",
  children,
  compact = false,
}: {
  title: ReactNode;
  lead?: ReactNode;
  crumbs?: Crumb[];
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <section data-hero="light" className="relative isolate overflow-hidden bg-paper-2">
      <div className="absolute -right-[12%] -top-[40%] -z-10 h-[75vh] w-[75vh] rounded-full bg-[radial-gradient(circle,rgba(182,205,163,0.5),transparent_64%)]" />
      <div className="absolute -bottom-[50%] -left-[10%] -z-10 h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(231,207,156,0.3),transparent_66%)]" />
      <FallingLeaves count={4} />
      {!image && (
        <Branch className="pointer-events-none absolute -right-12 top-20 -z-10 hidden w-80 rotate-[164deg] text-moss-400/30 md:block lg:right-[6%]" seed={9} />
      )}
      <div
        className={`mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 ${image ? "lg:grid-cols-[1.15fr_0.85fr] lg:gap-16" : ""} ${
          compact ? "pb-12 pt-32 md:pb-14 md:pt-36" : "pb-14 pt-32 md:pb-16 md:pt-40"
        }`}
      >
        <div>
          {crumbs && (
            <div className="rise mb-6" style={delay(50)}>
              <Breadcrumbs items={crumbs} dark={false} />
            </div>
          )}
          <h1 className="display-lg rise max-w-4xl text-forest-900" style={delay(140)}>
            {title}
          </h1>
          {lead && (
            <p className="rise mt-5 max-w-2xl text-[1.1rem] leading-relaxed text-ink-soft md:text-[1.15rem]" style={delay(260)}>
              {lead}
            </p>
          )}
          {children && (
            <div className="rise mt-8" style={delay(360)}>
              {children}
            </div>
          )}
        </div>
        {image && (
          <div className="rise relative" style={delay(220)}>
            <div className="leaf-shape-lg absolute inset-0 translate-x-4 translate-y-3 rotate-[3deg] bg-forest-800" aria-hidden="true" />
            <div className="leaf-shape-lg relative aspect-[16/10] overflow-hidden bg-paper-3 shadow-[0_30px_60px_-34px_rgba(17,48,26,0.55)] lg:aspect-[5/4]">
              <Image src={image} alt={imageAlt} fill preload sizes="(min-width: 1024px) 460px, 100vw" quality={75} className="object-cover" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
