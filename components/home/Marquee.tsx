import { LeafMark } from "@/components/ui/botanicals";

/** Slow-moving band of therapy approaches. */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center whitespace-nowrap">
          <span className="px-7 font-display text-[2rem] italic text-forest-900/85 md:px-10 md:text-[2.8rem]">{item}</span>
          <LeafMark className="h-4 w-4 shrink-0 text-moss-400" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={label} className="relative overflow-hidden border-y border-forest-900/10 bg-paper-2 py-7 md:py-9">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-paper-2 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-paper-2 to-transparent" />
    </section>
  );
}
