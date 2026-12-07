import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readJson, updateJson } from "./json";
import { seedArticles } from "@/lib/content/articles-seed";
import type { Article } from "@/lib/types";
import type { Locale } from "@/lib/i18n/config";

export const ARTICLES_TAG = "articles";

function sortByDate(list: Article[]): Article[] {
  return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Uncached, for the admin panel. */
export async function readArticles(): Promise<Article[]> {
  return sortByDate(await readJson<Article[]>("articles", seedArticles));
}

export async function getAllArticles(): Promise<Article[]> {
  "use cache";
  cacheTag(ARTICLES_TAG);
  cacheLife("max");
  return readArticles();
}

export async function getPublishedArticles(): Promise<Article[]> {
  const all = await getAllArticles();
  return all.filter((a) => a.status === "published");
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const all = await getPublishedArticles();
  return all.find((a) => a.slug === slug);
}

export function hasTranslation(article: Article, locale: Locale): boolean {
  return Boolean(article.title[locale]?.trim() && article.content[locale]?.replace(/<[^>]+>/g, "").trim());
}

/** Picks the requested locale, falling back to Bulgarian when a translation is missing. */
export function localizeArticle(article: Article, locale: Locale) {
  const translated = hasTranslation(article, locale);
  const l: Locale = translated ? locale : "bg";
  return {
    ...article,
    translated,
    contentLocale: l,
    t: {
      title: article.title[l],
      excerpt: article.excerpt[l] || article.excerpt.bg,
      content: article.content[l],
      coverAlt: article.coverAlt[l] || article.coverAlt.bg || article.title[l],
      seoTitle: article.seoTitle?.[l] || article.title[l],
      seoDescription: article.seoDescription?.[l] || article.excerpt[l] || article.excerpt.bg,
    },
  };
}

export function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export async function upsertArticle(article: Article): Promise<void> {
  await updateJson<Article[]>("articles", seedArticles, (list) => {
    const index = list.findIndex((a) => a.id === article.id);
    if (index === -1) return [...list, article];
    const copy = [...list];
    copy[index] = article;
    return copy;
  });
}

export async function deleteArticle(id: string): Promise<void> {
  await updateJson<Article[]>("articles", seedArticles, (list) => list.filter((a) => a.id !== id));
}
