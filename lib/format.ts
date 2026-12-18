import type { Locale } from "@/lib/i18n/config";
import type { Settings, TimeWindow, Weekday } from "@/lib/types";

/** "+359886040920" -> "0886 040 920" (bg) / "+359 886 040 920" (en) */
export function formatPhone(phone: string, locale: Locale = "bg"): string {
  const digits = phone.replace(/[^\d+]/g, "");
  const m = digits.match(/^(?:\+359|00359|0)(\d{3})(\d{3})(\d{3})$/);
  if (!m) return phone;
  return locale === "bg" ? `0${m[1]} ${m[2]} ${m[3]}` : `+359 ${m[1]} ${m[2]} ${m[3]}`;
}

export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return `tel:${digits}`;
  if (digits.startsWith("0")) return `tel:+359${digits.slice(1)}`;
  return `tel:${digits}`;
}

/** Opens a Viber chat with the number (international format, as Viber expects). */
export function viberHref(phone: string): string {
  return `viber://chat?number=${encodeURIComponent(telHref(phone).replace("tel:", ""))}`;
}

export function formatPrice(value: number, settings: Pick<Settings, "currency">, locale: Locale): string {
  const n = new Intl.NumberFormat(locale === "bg" ? "bg-BG" : "en-GB", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
  return locale === "bg" ? `${n} ${settings.currency}` : `${settings.currency}${n}`;
}

export function formatWindows(windows: TimeWindow[]): string {
  return windows.map((w) => `${w.start}-${w.end}`).join(", ");
}

/** Groups consecutive weekdays that share the same hours: "Пн, Пт 14:00-19:00". */
export function scheduleRows(weekly: Record<Weekday, TimeWindow[]>, names: Record<Weekday, string>, locale: Locale = "bg") {
  const range = (a: string, b: string) => (locale === "bg" ? `${a} до ${b.toLowerCase()}` : `${a} to ${b}`);
  const order: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const groups: Array<{ days: Weekday[]; hours: string }> = [];
  for (const day of order) {
    const hours = formatWindows(weekly[day] ?? []);
    const last = groups[groups.length - 1];
    const prevDay = last?.days[last.days.length - 1];
    const consecutive = prevDay && order.indexOf(day) === order.indexOf(prevDay) + 1;
    if (last && last.hours === hours && consecutive) last.days.push(day);
    else groups.push({ days: [day], hours });
  }
  return groups.map((g) => ({
    label: g.days.length > 2 ? range(names[g.days[0]], names[g.days[g.days.length - 1]]) : g.days.map((d) => names[d]).join(", "),
    hours: g.hours,
    days: g.days,
  }));
}

export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Sofia",
  }).format(new Date(iso));
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
    н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sht",
    ъ: "a", ь: "y", ю: "yu", я: "ya", ѝ: "i",
  };
  return input
    .toLowerCase()
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
