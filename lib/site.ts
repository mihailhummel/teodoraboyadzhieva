/**
 * Global, non-editable site constants.
 * Editable data (phone, address, socials, prices, schedule) lives in the settings store
 * and is managed from /adminpanel.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const SITE = {
  name: { bg: "Теодора Бояджиева", en: "Teodora Boyadzhieva" },
  fullName: { bg: "Теодора Драгозова-Бояджиева", en: "Teodora Dragozova-Boyadzhieva" },
  brand: { bg: "Психолог Теодора Бояджиева", en: "Psychologist Teodora Boyadzhieva" },
  role: {
    bg: "Психолог, психотерапевт и хипнотерапевт",
    en: "Psychologist, psychotherapist and hypnotherapist",
  },
  city: { bg: "Шумен", en: "Shumen" },
  logo: "/images/logo.png",
  portrait: "/images/teodora-portrait.jpg",
  congressPhoto: "/images/teodora-congress.jpg",
  /** Registration number in the Society of Psychologists in Bulgaria */
  dpbNumber: "1526",
} as const;

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
