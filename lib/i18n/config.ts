export const locales = ["bg", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "bg";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/**
 * Internal route keys map to localized public URL segments.
 * Internal folders under app/[lang] use the English names.
 * Bulgarian URLs have no locale prefix, English URLs live under /en.
 */
export const routeSegments = {
  about: { bg: "za-men", en: "about" },
  services: { bg: "uslugi", en: "services" },
  articles: { bg: "statii", en: "articles" },
  contact: { bg: "kontakti", en: "contact" },
  book: { bg: "zapazi-chas", en: "book" },
  faq: { bg: "vaprosi", en: "faq" },
  privacy: { bg: "poveritelnost", en: "privacy" },
} as const;

export type RouteKey = keyof typeof routeSegments;
export type PageKey = RouteKey | "home";

/** Service slugs per locale. Kept here (small, client safe) for the language switcher. */
export const serviceSlugs = {
  individual: { bg: "individualno-konsultirane", en: "individual-counselling" },
  couples: { bg: "konsultirane-na-dvoyki", en: "couples-counselling" },
  family: { bg: "semeyno-konsultirane", en: "family-counselling" },
  children: { bg: "detski-psiholog", en: "children-and-teens" },
  online: { bg: "onlayn-konsultirane", en: "online-counselling" },
  hypnotherapy: { bg: "hipnoterapiya", en: "hypnotherapy" },
  group: { bg: "grupova-terapiya", en: "group-therapy" },
  trainings: { bg: "treningi", en: "trainings" },
} as const;

export type ServiceId = keyof typeof serviceSlugs;

export function serviceIdFromSlug(slug: string, locale: Locale): ServiceId | undefined {
  return (Object.keys(serviceSlugs) as ServiceId[]).find((id) => serviceSlugs[id][locale] === slug);
}

/** Build a public href for a page key in a locale, with optional extra segments. */
export function href(locale: Locale, key: PageKey = "home", ...rest: string[]): string {
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  if (key === "home") return prefix || "/";
  const parts = [routeSegments[key][locale], ...rest.filter(Boolean)];
  return `${prefix}/${parts.join("/")}`;
}

export function serviceHref(locale: Locale, id: ServiceId): string {
  return href(locale, "services", serviceSlugs[id][locale]);
}

export function articleHref(locale: Locale, slug: string): string {
  return href(locale, "articles", slug);
}

/** Resolve a public pathname into its page key and extra segments. */
export function parsePublicPath(pathname: string): { locale: Locale; key: PageKey | null; rest: string[] } {
  const segments = pathname.split("/").filter(Boolean).map((s) => decodeURIComponent(s));
  let locale: Locale = defaultLocale;
  if (segments[0] && isLocale(segments[0]) && segments[0] !== defaultLocale) {
    locale = segments.shift() as Locale;
  }
  if (segments.length === 0) return { locale, key: "home", rest: [] };
  const first = segments[0];
  const key = (Object.keys(routeSegments) as RouteKey[]).find((k) => routeSegments[k][locale] === first);
  return { locale, key: key ?? null, rest: segments.slice(1) };
}

/** Translate the current public pathname into the equivalent path in another locale. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const { locale, key, rest } = parsePublicPath(pathname);
  if (!key) return href(target, "home");
  if (key === "services" && rest[0]) {
    const id = serviceIdFromSlug(rest[0], locale);
    return id ? serviceHref(target, id) : href(target, "services");
  }
  return href(target, key, ...rest);
}

export const ogLocale: Record<Locale, string> = { bg: "bg_BG", en: "en_GB" };
export const htmlLang: Record<Locale, string> = { bg: "bg", en: "en" };
