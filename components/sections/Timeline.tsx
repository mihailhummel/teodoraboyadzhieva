/** Vertical branch with leaf nodes. Used for education and experience. */
export function Timeline({ items }: { items: Array<{ title: string; place: string }> }) {
  return (
    <ol className="relative border-l border-forest-900/15 pl-8">
      {items.map((item, i) => (
        <li key={i} className="relative pb-9 last:pb-0">
          <span
            className="absolute -left-[2.43rem] top-1.5 block h-3.5 w-3.5 rounded-[0_70%_0_70%] border border-moss-500 bg-paper"
            aria-hidden="true"
          />
          <h3 className="font-display text-[1.45rem] leading-snug text-forest-900">{item.title}</h3>
          <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{item.place}</p>
        </li>
      ))}
    </ol>
  );
}
