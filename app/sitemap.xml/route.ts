import { href, locales, serviceHref, articleHref, type PageKey, type ServiceId } from "@/lib/i18n/config";
import { services } from "@/lib/content/services";
import { getPublishedArticles, hasTranslation, localizeArticle } from "@/lib/store/articles";
import { absoluteUrl as absolute, SITE_URL } from "@/lib/site";

/**
 * Hand-written instead of app/sitemap.ts so that it can carry an <?xml-stylesheet?> (a readable
 * page in Firefox and Safari), be indented, and escape every value (Next.js left "&" in image
 * URLs unescaped, which made the whole file invalid).
 */

/** Same form as the canonical tags on the pages: the home page has no trailing slash. */
const absoluteUrl = (path: string) => (path === "/" ? SITE_URL : absolute(path));

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** Date of the last content update of the static pages. */
const SITE_UPDATED = "2026-12-18";

type Entry = {
  url: string;
  lastModified: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
  alternates: Record<string, string>;
  images?: Array<{ url: string; title?: string }>;
};

const pages: Array<{ key: PageKey; priority: number; changeFrequency: Entry["changeFrequency"] }> = [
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
  return { "bg-BG": absoluteUrl(bg), ...(en ? { en: absoluteUrl(en) } : {}), "x-default": absoluteUrl(bg) };
}

const day = (iso: string) => iso.slice(0, 10);
const later = (a: string, b: string) => (day(a) > day(b) ? day(a) : day(b));

function toXml(entries: Entry[]): string {
  const urls = entries.map((e) => {
    const lines = [
      `  <url>`,
      `    <loc>${esc(e.url)}</loc>`,
      `    <lastmod>${esc(e.lastModified)}</lastmod>`,
      `    <changefreq>${e.changeFrequency}</changefreq>`,
      `    <priority>${(Math.round(e.priority * 100) / 100).toString()}</priority>`,
      ...Object.entries(e.alternates).map(
        ([lang, url]) => `    <xhtml:link rel="alternate" hreflang="${esc(lang)}" href="${esc(url)}" />`,
      ),
      ...(e.images ?? []).flatMap((img) => [
        `    <image:image>`,
        `      <image:loc>${esc(img.url)}</image:loc>`,
        ...(img.title ? [`      <image:title>${esc(img.title)}</image:title>`] : []),
        `    </image:image>`,
      ]),
      `  </url>`,
    ];
    return lines.join("\n");
  });
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`,
    ...urls,
    `</urlset>`,
    ``,
  ].join("\n");
}

export async function GET() {
  const articles = await getPublishedArticles();
  // The home page and the article list show the newest articles, so they change when one is published.
  const newest = articles.reduce((d, a) => later(a.updatedAt, d), SITE_UPDATED);
  const entries: Entry[] = [];

  for (const p of pages) {
    const lastModified = p.key === "home" || p.key === "articles" ? newest : SITE_UPDATED;
    for (const locale of locales) {
      entries.push({
        url: absoluteUrl(href(locale, p.key)),
        lastModified,
        changeFrequency: p.changeFrequency,
        priority: locale === "bg" ? p.priority : Math.max(0.1, p.priority - 0.2),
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
        images: [{ url: s.image.replace("w=2000", "w=1200"), title: s.title[locale] }],
      });
    }
  }

  for (const a of articles) {
    const translated = hasTranslation(a, "en");
    const alternates = languages(articleHref("bg", a.slug), translated ? articleHref("en", a.slug) : undefined);
    const image = (locale: "bg" | "en") =>
      a.coverImage ? [{ url: absoluteUrl(a.coverImage), title: localizeArticle(a, locale).t.title }] : undefined;
    entries.push({
      url: absoluteUrl(articleHref("bg", a.slug)),
      lastModified: day(a.updatedAt),
      changeFrequency: "monthly",
      priority: 0.7,
      alternates,
      images: image("bg"),
    });
    if (translated) {
      entries.push({
        url: absoluteUrl(articleHref("en", a.slug)),
        lastModified: day(a.updatedAt),
        changeFrequency: "monthly",
        priority: 0.5,
        alternates,
        images: image("en"),
      });
    }
  }

  return new Response(toXml(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
