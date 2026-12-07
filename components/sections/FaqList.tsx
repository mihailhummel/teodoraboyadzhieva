import type { FaqItem } from "@/lib/content/faq";
import type { Locale } from "@/lib/i18n/config";

/** Native disclosure list: accessible, works without JavaScript, animated where supported. */
export function FaqList({ items, locale, dark = false }: { items: FaqItem[]; locale: Locale; dark?: boolean }) {
  return (
    <div className={`faq border-t ${dark ? "border-sage-300/20" : "border-forest-900/15"}`}>
      {items.map((item) => (
        <details key={item.q.bg} className={`group border-b ${dark ? "border-sage-300/20" : "border-forest-900/15"}`}>
          <summary
            className={`flex cursor-pointer list-none items-center gap-6 py-[1.1rem] font-display text-[1.3rem] leading-snug md:text-[1.45rem] [&::-webkit-details-marker]:hidden ${
              dark ? "text-paper" : "text-forest-900"
            }`}
          >
            <span className="flex-1">{item.q[locale]}</span>
            <span className="relative h-4 w-4 shrink-0" aria-hidden="true">
              <span className="absolute left-0 top-1/2 h-px w-4 bg-current opacity-60" />
              <span className="absolute left-1/2 top-0 h-4 w-px bg-current opacity-60 transition-transform duration-500 group-open:scale-y-0" />
            </span>
          </summary>
          <p className={`max-w-3xl pb-6 pr-10 text-[1.05rem] leading-relaxed ${dark ? "text-sage-200" : "text-ink-soft"}`}>{item.a[locale]}</p>
        </details>
      ))}
    </div>
  );
}
