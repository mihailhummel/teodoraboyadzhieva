import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readJson, updateJson } from "./json";
import { db, hasDatabase, iso } from "./db";
import { seedArticles } from "@/lib/content/articles-seed";
import type { Article } from "@/lib/types";
import type { Locale } from "@/lib/i18n/config";

export const ARTICLES_TAG = "articles";

function sortByDate(list: Article[]): Article[] {
  return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/* ---------------- Database ---------------- */

type ArticleRow = {
  id: string;
  slug: string;
  status: Article["status"];
  published_at: Date;
  updated_at: Date;
  cover_image: string;
  cover_alt: Article["coverAlt"];
  title: Article["title"];
  excerpt: Article["excerpt"];
  content: Article["content"];
  seo_title: Article["seoTitle"];
  seo_description: Article["seoDescription"];
  tags: string[];
};

function fromRow(r: ArticleRow): Article {
  return {
    id: r.id,
    slug: r.slug,
    status: r.status,
    publishedAt: iso(r.published_at),
    updatedAt: iso(r.updated_at),
    coverImage: r.cover_image,
    coverAlt: r.cover_alt,
    title: r.title,
    excerpt: r.excerpt,
    content: r.content,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    tags: r.tags ?? [],
  };
}

async function dbUpsert(sql: ReturnType<typeof db>, a: Article): Promise<void> {
  const j = (v: unknown) => sql.json(v as never);
  await sql`
    insert into public.articles (id, slug, status, published_at, updated_at, cover_image, cover_alt, title, excerpt, content, seo_title, seo_description, tags)
    values (${a.id}, ${a.slug}, ${a.status}, ${a.publishedAt}, ${a.updatedAt}, ${a.coverImage}, ${j(a.coverAlt)}, ${j(a.title)},
            ${j(a.excerpt)}, ${j(a.content)}, ${j(a.seoTitle)}, ${j(a.seoDescription)}, ${a.tags})
    on conflict (id) do update set
      slug = excluded.slug, status = excluded.status, published_at = excluded.published_at, updated_at = excluded.updated_at,
      cover_image = excluded.cover_image, cover_alt = excluded.cover_alt, title = excluded.title, excerpt = excluded.excerpt,
      content = excluded.content, seo_title = excluded.seo_title, seo_description = excluded.seo_description, tags = excluded.tags
  `;
}

/**
 * The starting articles are imported into an empty database once. A flag in site_meta records that, so
 * articles the psychologist deletes later do not come back.
 */
async function ensureSeeded(): Promise<void> {
  const sql = db();
  const done = await sql`select 1 from public.site_meta where key = 'articles_seeded'`;
  if (done.length) return;
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('teodora:articles_seed'))`;
    const again = await tx`select 1 from public.site_meta where key = 'articles_seeded'`;
    if (again.length) return;
    for (const a of seedArticles) {
      const j = (v: unknown) => tx.json(v as never);
      await tx`
        insert into public.articles (id, slug, status, published_at, updated_at, cover_image, cover_alt, title, excerpt, content, seo_title, seo_description, tags)
        values (${a.id}, ${a.slug}, ${a.status}, ${a.publishedAt}, ${a.updatedAt}, ${a.coverImage}, ${j(a.coverAlt)}, ${j(a.title)},
                ${j(a.excerpt)}, ${j(a.content)}, ${j(a.seoTitle)}, ${j(a.seoDescription)}, ${a.tags})
        on conflict do nothing
      `;
    }
    await tx`insert into public.site_meta (key, value) values ('articles_seeded', ${tx.json({ at: new Date().toISOString(), count: seedArticles.length } as never)})`;
  });
}

/* ---------------- Public API ---------------- */

/** Uncached, for the admin panel. */
export async function readArticles(): Promise<Article[]> {
  if (!hasDatabase()) return sortByDate(await readJson<Article[]>("articles", seedArticles));
  await ensureSeeded();
  const rows = await db()<ArticleRow[]>`select * from public.articles order by published_at desc`;
  return rows.map(fromRow);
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
  if (hasDatabase()) {
    await ensureSeeded();
    return dbUpsert(db(), article);
  }
  await updateJson<Article[]>("articles", seedArticles, (list) => {
    const index = list.findIndex((a) => a.id === article.id);
    if (index === -1) return [...list, article];
    const copy = [...list];
    copy[index] = article;
    return copy;
  });
}

export async function deleteArticle(id: string): Promise<void> {
  if (hasDatabase()) {
    await db()`delete from public.articles where id = ${id}`;
    return;
  }
  await updateJson<Article[]>("articles", seedArticles, (list) => list.filter((a) => a.id !== id));
}
