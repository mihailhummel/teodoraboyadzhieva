/**
 * Global, non-editable site constants.
 * Editable data (phone, address, socials, prices, schedule) lives in the settings store
 * and is managed from /adminpanel.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  // Vercel sets this for every deployment: the project's production address.
  (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

/** Google Tag Manager container (Google Analytics runs inside it). */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-56M58S59";

/**
 * Only the production deployment may be indexed. Vercel preview deployments (every branch and
 * pull request gets its own address) would otherwise show up in Google as copies of the site.
 */
export const INDEXABLE = (process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV ?? "production") === "production";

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
