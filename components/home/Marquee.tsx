import { LeafMark } from "@/components/ui/botanicals";

/** Slow-moving green band of therapy approaches, closing the first screen. */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center whitespace-nowrap">
          <span className="px-6 font-display text-[1.2rem] text-sage-100 md:px-9 md:text-[1.4rem]">{item}</span>
          <LeafMark className="h-3.5 w-3.5 shrink-0 text-honey" />
        </li>
      ))}
    </ul>
  );
  return (
    <div role="region" aria-label={label} className="relative shrink-0 overflow-hidden bg-forest-800 py-3.5 md:py-4">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
