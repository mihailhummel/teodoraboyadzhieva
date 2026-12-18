import type { Metadata } from "next";
import { href, ogLocale, type Locale, type PageKey } from "@/lib/i18n/config";
import { absoluteUrl, SITE, SITE_URL } from "@/lib/site";
import { getDictionary } from "@/lib/i18n/dictionary";
import type { Settings, Weekday } from "@/lib/types";
import { telHref } from "@/lib/format";

type Alternates = Partial<Record<Locale, string>>;

export function ogImageUrl(locale: Locale): string {
  return absoluteUrl(`/api/og/${locale}`);
}

/** Stock photos are requested at the 1200x630 size social networks and search use for previews. */
export function shareImage(image: { url: string; alt: string; width?: number; height?: number }) {
  try {
    const u = new URL(image.url);
    if (u.hostname === "images.pexels.com" || u.hostname === "images.unsplash.com") {
      u.searchParams.set("w", "1200");
      u.searchParams.set("h", "630");
      u.searchParams.set("fit", "crop");
      return { ...image, url: u.toString(), width: 1200, height: 630 };
    }
  } catch {}
  return image;
}

/** Builds complete metadata: title, description, canonical, hreflang, Open Graph and Twitter. */
export function buildMetadata(opts: {
  locale: Locale;
  title: string;
  description: string;
  path: string;
  alternates?: Alternates;
  image?: { url: string; alt: string; width?: number; height?: number };
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  const dict = getDictionary(opts.locale);
  const suffixed = `${opts.title} | ${dict.meta.titleSuffix}`;
  // Search results cut titles at roughly 60 characters: drop the name suffix rather than lose the topic.
  const fullTitle = opts.absoluteTitle || suffixed.length > 65 ? opts.title : suffixed;
  const languages: Record<string, string> = {};
  if (opts.alternates?.bg) languages["bg-BG"] = absoluteUrl(opts.alternates.bg);
  if (opts.alternates?.en) languages["en"] = absoluteUrl(opts.alternates.en);
  if (opts.alternates?.bg) languages["x-default"] = absoluteUrl(opts.alternates.bg);
  const image = opts.image ? shareImage(opts.image) : { url: ogImageUrl(opts.locale), alt: SITE.brand[opts.locale], width: 1200, height: 630 };

  return {
    title: { absolute: fullTitle },
    description: opts.description,
    alternates: {
      canonical: absoluteUrl(opts.path),
      languages: Object.keys(languages).length ? languages : undefined,
      // Lets feed readers and crawlers find new articles from any page.
      types: { "application/rss+xml": [{ url: absoluteUrl("/feed.xml"), title: SITE.brand.bg }] },
    },
    openGraph: {
      type: opts.type ?? "website",
      url: absoluteUrl(opts.path),
      title: fullTitle,
      description: opts.description,
      siteName: SITE.brand[opts.locale],
      locale: ogLocale[opts.locale],
      alternateLocale: opts.locale === "bg" ? [ogLocale.en] : [ogLocale.bg],
      images: [{ url: image.url, alt: image.alt, width: image.width, height: image.height }],
      ...(opts.type === "article"
        ? { publishedTime: opts.publishedTime, modifiedTime: opts.modifiedTime, authors: [SITE.name[opts.locale]] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: opts.description,
      images: [image.url],
    },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  };
}

/** Same-page alternates for static page keys. */
export function pageAlternates(key: PageKey, ...rest: string[]): Alternates {
  return { bg: href("bg", key, ...rest), en: href("en", key, ...rest) };
}

/* ---------------- JSON-LD ---------------- */

const dayMap: Record<Weekday, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export const BUSINESS_ID = `${SITE_URL}/#practice`;
export const PERSON_ID = `${SITE_URL}/#teodora`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function businessJsonLd(settings: Settings, locale: Locale) {
  const c = settings.contact;
  const sameAs = Object.values(settings.social).filter(Boolean);
  const prices = settings.prices.map((p) => p.price);
  const opening = (Object.keys(settings.booking.weekly) as Weekday[]).flatMap((d) =>
    settings.booking.weekly[d].map((w) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${dayMap[d]}`,
      opens: w.start,
      closes: w.end,
    })),
  );
  return {
    "@context": "https://schema.org",
    "@type": ["MedicalBusiness", "ProfessionalService"],
    "@id": BUSINESS_ID,
    name: SITE.brand[locale],
    alternateName: locale === "bg" ? "Психолог в Шумен Теодора Бояджиева" : "Teodora Boyadzhieva, psychologist in Shumen",
    description: getDictionary(locale).meta.homeDescription,
    url: absoluteUrl(href(locale, "home")),
    logo: absoluteUrl(SITE.logo),
    image: [absoluteUrl(SITE.portrait), absoluteUrl(SITE.congressPhoto)],
    telephone: telHref(c.phone).replace("tel:", ""),
    email: c.email,
    priceRange: prices.length ? `${Math.min(...prices)}-${Math.max(...prices)} EUR` : undefined,
    currenciesAccepted: "EUR",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${c.street[locale]}, ${c.office[locale]}`,
      addressLocality: c.city[locale],
      postalCode: c.postalCode,
      addressRegion: locale === "bg" ? "Шумен" : "Shumen",
      addressCountry: "BG",
    },
    geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`,
    areaServed: [
      { "@type": "City", name: locale === "bg" ? "Шумен" : "Shumen" },
      { "@type": "AdministrativeArea", name: locale === "bg" ? "Област Шумен" : "Shumen Province" },
      { "@type": "Country", name: locale === "bg" ? "България" : "Bulgaria" },
    ],
    availableLanguage: ["bg"],
    openingHoursSpecification: opening,
    founder: { "@id": PERSON_ID },
    employee: { "@id": PERSON_ID },
    sameAs: sameAs.length ? sameAs : undefined,
    knowsAbout: [
      "Psychotherapy",
      "Psychological counselling",
      "Cognitive behavioural therapy",
      "Hypnotherapy",
      "EMDR",
      "Family therapy",
      "Anxiety",
      "Depression",
      "Panic attacks",
    ],
  };
}

export function personJsonLd(settings: Settings, locale: Locale) {
  const sameAs = Object.values(settings.social).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE.name[locale],
    alternateName: SITE.fullName[locale],
    jobTitle: SITE.role[locale],
    image: absoluteUrl(SITE.portrait),
    url: absoluteUrl(href(locale, "about")),
    worksFor: { "@id": BUSINESS_ID },
    telephone: telHref(settings.contact.phone).replace("tel:", ""),
    email: settings.contact.email,
    address: { "@type": "PostalAddress", addressLocality: settings.contact.city[locale], addressCountry: "BG" },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: locale === "bg" ? "ВСУ „Черноризец Храбър“" : "Varna Free University" },
      { "@type": "CollegeOrUniversity", name: locale === "bg" ? "СУ „Св. Климент Охридски“" : "Sofia University" },
      { "@type": "CollegeOrUniversity", name: locale === "bg" ? "Медицински университет, Варна" : "Medical University of Varna" },
    ],
    memberOf: [
      { "@type": "Organization", name: locale === "bg" ? "Дружество на психолозите в България" : "Society of Psychologists in Bulgaria" },
      { "@type": "Organization", name: locale === "bg" ? "Българска асоциация по психоонкология" : "Bulgarian Association of Psycho-Oncology" },
    ],
    knowsLanguage: "bg",
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

export function websiteJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl(href(locale, "home")),
    name: SITE.brand[locale],
    inLanguage: locale === "bg" ? "bg-BG" : "en",
    publisher: { "@id": BUSINESS_ID },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

export function serviceJsonLd(opts: { name: string; description: string; path: string; price?: number; locale: Locale; image: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    image: opts.image,
    serviceType: opts.name,
    provider: { "@id": BUSINESS_ID },
    areaServed: { "@type": "City", name: opts.locale === "bg" ? "Шумен" : "Shumen" },
    ...(opts.price
      ? {
          offers: {
            "@type": "Offer",
            price: opts.price,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            url: absoluteUrl(opts.path),
          },
        }
      : {}),
  };
}

export function articleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  image: string;
  published: string;
  modified: string;
  locale: Locale;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: opts.title,
    description: opts.description,
    image: [opts.image],
    datePublished: opts.published,
    dateModified: opts.modified,
    inLanguage: opts.locale === "bg" ? "bg-BG" : "en",
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(opts.path) },
    author: { "@id": PERSON_ID, "@type": "Person", name: SITE.name[opts.locale], url: absoluteUrl(href(opts.locale, "about")) },
    publisher: { "@id": BUSINESS_ID },
  };
}

/** Serialises JSON-LD safely for a <script> tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
