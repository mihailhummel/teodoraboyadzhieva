import { getPublishedArticles, localizeArticle } from "@/lib/store/articles";
import { articleHref, href } from "@/lib/i18n/config";
import { absoluteUrl, SITE, SITE_URL } from "@/lib/site";

/**
 * RSS feed of the articles. Google, Bing and feed readers poll it, so a newly published article is
 * found within hours. It is also listed in robots.txt next to the sitemap.
 */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export async function GET() {
  const articles = await getPublishedArticles();
  const newest = articles.reduce((d, a) => (a.updatedAt > d ? a.updatedAt : d), "2026-12-18T00:00:00.000Z");
  const items = articles.map((article) => {
    const a = localizeArticle(article, "bg");
    const url = absoluteUrl(articleHref("bg", a.slug));
    return [
      `    <item>`,
      `      <title>${esc(a.t.title)}</title>`,
      `      <link>${esc(url)}</link>`,
      `      <guid isPermaLink="true">${esc(url)}</guid>`,
      `      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>`,
      `      <description>${esc(a.t.excerpt)}</description>`,
      `    </item>`,
    ].join("\n");
  });
  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `  <channel>`,
    `    <title>${esc(`Статии | ${SITE.brand.bg}`)}</title>`,
    `    <link>${esc(absoluteUrl(href("bg", "articles")))}</link>`,
    `    <atom:link href="${esc(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    `    <description>${esc("Статии за психично здраве, отношения и родителство от психолог Теодора Бояджиева, Шумен.")}</description>`,
    `    <language>bg</language>`,
    `    <lastBuildDate>${new Date(newest).toUTCString()}</lastBuildDate>`,
    ...items,
    `  </channel>`,
    `</rss>`,
    ``,
  ].join("\n");
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
