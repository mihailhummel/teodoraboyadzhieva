import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { formatPrice } from "@/lib/format";
import type { Settings } from "@/lib/types";

/** Fee table rendered as quiet editorial rows. */
export function Prices({
  locale,
  settings,
  dark = false,
}: {
  locale: Locale;
  settings: Settings;
  dark?: boolean;
}) {
  const t = getDictionary(locale);
  return (
    <div>
      <ul
        className={`border-t ${dark ? "border-sage-300/20" : "border-forest-900/15"}`}
      >
        {settings.prices.map((p) => (
          <li
            key={p.id}
            className={`grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b py-5 ${dark ? "border-sage-300/20" : "border-forest-900/15"}`}
          >
            <h3
              className={`font-display text-[1.45rem] leading-tight md:text-[1.6rem] ${dark ? "text-paper" : "text-forest-900"}`}
            >
              {p.name[locale]}
            </h3>
            <p
              className={`font-display text-[1.8rem] leading-none md:text-[2.1rem] ${dark ? "text-honey-soft" : "text-forest-700"}`}
            >
              {formatPrice(p.price, settings, locale)}*
            </p>
            <p
              className={`text-[1rem] leading-relaxed ${dark ? "text-sage-200" : "text-ink-soft"}`}
            >
              {p.note[locale]}
            </p>
            <p
              className={`text-right text-[0.95rem] ${dark ? "text-sage-200" : "text-muted"}`}
            >
              {p.durationMin} {t.common.minutes}
            </p>
          </li>
        ))}
      </ul>
      <p
        className={`mt-4 text-[0.98rem] leading-relaxed ${dark ? "text-sage-200" : "text-muted"}`}
      >
        *{t.services.priceVaries}
      </p>
    </div>
  );
}
