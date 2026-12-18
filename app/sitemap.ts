import type { MetadataRoute } from "next";
import { href, locales, serviceHref, articleHref, type PageKey, type ServiceId } from "@/lib/i18n/config";
import { services } from "@/lib/content/services";
import { getPublishedArticles, hasTranslation } from "@/lib/store/articles";
import { absoluteUrl as absolute, SITE_URL } from "@/lib/site";

/** Same form as the canonical tags on the pages: the home page has no trailing slash. */
const absoluteUrl = (path: string) => (path === "/" ? SITE_URL : absolute(path));

/**
 * Next.js escapes <loc> but writes <image:loc> as is, and stock photo URLs contain "&",
 * which breaks the XML. Escape image URLs ourselves.
 */
const imageUrl = (url: string) => url.replace(/&(?!amp;)/g, "&amp;");

/** Priorities like 0.8 - 0.2 would otherwise print as 0.6000000000000001. */
const round = (n: number) => Math.round(n * 10) / 10;

/** Date of the last content update of the static pages. */
const SITE_UPDATED = "2026-12-18";

const pages: Array<{ key: PageKey; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }> = [
  { key: "home", priority: 1, changeFrequency: "weekly" },
  { key: "services", priority: 0.9, changeFrequency: "monthly" },
  { key: "book", priority: 0.9, changeFrequency: "weekly" },
  { key: "about", priority: 0.8, changeFrequency: "monthly" },
  { key: "contact", priority: 0.8, changeFrequency: "monthly" },
  { key: "articles", priority: 0.7, changeFrequency: "weekly" },
  { key: "faq", priority: 0.6, changeFrequency: "monthly" },
  { key: "privacy", priority: 0.2, changeFrequency: "yearly" },
];

function languages(bg: string, en?: string) {
  return { languages: { "bg-BG": absoluteUrl(bg), ...(en ? { en: absoluteUrl(en) } : {}), "x-default": absoluteUrl(bg) } };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  for (const p of pages) {
    for (const locale of locales) {
      entries.push({
        url: absoluteUrl(href(locale, p.key)),
        lastModified: SITE_UPDATED,
        changeFrequency: p.changeFrequency,
        priority: round(locale === "bg" ? p.priority : Math.max(0.1, p.priority - 0.2)),
        alternates: languages(href("bg", p.key), href("en", p.key)),
      });
    }
  }

  for (const s of services) {
    const id = s.id as ServiceId;
    for (const locale of locales) {
      entries.push({
        url: absoluteUrl(serviceHref(locale, id)),
        lastModified: SITE_UPDATED,
        changeFrequency: "monthly",
        priority: locale === "bg" ? 0.85 : 0.6,
        alternates: languages(serviceHref("bg", id), serviceHref("en", id)),
        images: [imageUrl(s.image.replace("w=2000", "w=1200"))],
      });
    }
  }

  for (const a of await getPublishedArticles()) {
    const translated = hasTranslation(a, "en");
    const alt = languages(articleHref("bg", a.slug), translated ? articleHref("en", a.slug) : undefined);
    entries.push({
      url: absoluteUrl(articleHref("bg", a.slug)),
      lastModified: a.updatedAt,
      changeFrequency: "yearly",
      priority: 0.7,
      alternates: alt,
      images: a.coverImage ? [imageUrl(absoluteUrl(a.coverImage))] : undefined,
    });
    if (translated) {
      entries.push({
        url: absoluteUrl(articleHref("en", a.slug)),
        lastModified: a.updatedAt,
        changeFrequency: "yearly",
        priority: 0.5,
        alternates: alt,
      });
    }
  }

  return entries;
}
