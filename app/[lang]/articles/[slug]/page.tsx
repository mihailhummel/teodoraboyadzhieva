import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/PageHero";
import { LeafLink, VineLink } from "@/components/ui/LeafButton";
import { Branch } from "@/components/ui/botanicals";
import { JsonLd } from "@/components/ui/JsonLd";
import { ArticleCard } from "@/components/sections/ArticleCard";
import { articleHref, href, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getArticleBySlug, getPublishedArticles, localizeArticle, readingMinutes } from "@/lib/store/articles";
import { articleJsonLd, buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { SITE, absoluteUrl } from "@/lib/site";
import { delay } from "@/lib/style";

// The slug decides between the page and a real 404 status, so it is read before any Suspense
// boundary. Pages are prerendered, so a blocking navigation here is a fast static response.
export const instant = false;

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  // Cache Components needs at least one sample; an unknown slug simply renders the 404 page.
  return articles.length ? articles.map((a) => ({ slug: a.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/articles/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const article = await getArticleBySlug(slug);
  if (!article) return {};
  const a = localizeArticle(article, lang);
  return buildMetadata({
    locale: lang,
    title: a.t.seoTitle,
    description: a.t.seoDescription,
    path: articleHref(lang, a.slug),
    // Only advertise the English URL when a real translation exists.
    alternates: localizeArticle(article, "en").translated
      ? { bg: articleHref("bg", a.slug), en: articleHref("en", a.slug) }
      : { bg: articleHref("bg", a.slug) },
    type: "article",
    publishedTime: a.publishedAt,
    modifiedTime: a.updatedAt,
    image: a.coverImage ? { url: absoluteUrl(a.coverImage), alt: a.t.coverAlt } : undefined,
    noindex: lang === "en" && !a.translated,
  });
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/articles/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const article = await getArticleBySlug(slug);
  if (!article) notFound();
  const a = localizeArticle(article, lang);
  const t = getDictionary(lang);
  const others = (await getPublishedArticles()).filter((x) => x.id !== article.id).slice(0, 3);
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.articles, path: href(lang, "articles") },
    { name: a.t.title, path: articleHref(lang, a.slug) },
  ];

  return (
    <>
      <section data-hero="light" className="relative isolate overflow-hidden bg-paper-2">
        <div className="absolute -right-[12%] -top-[40%] -z-10 h-[75vh] w-[75vh] rounded-full bg-[radial-gradient(circle,rgba(182,205,163,0.5),transparent_64%)]" />
        <Branch className="pointer-events-none absolute -right-12 top-20 -z-10 hidden w-80 rotate-[164deg] text-moss-400/30 md:block lg:right-[6%]" seed={9} />
        <div className="mx-auto max-w-4xl px-5 pb-16 pt-32 sm:px-8 md:pb-24 md:pt-36">
          <div className="rise" style={delay(50)}>
            <Breadcrumbs items={crumbs} dark={false} />
          </div>
          <p className="rise mt-8 text-[0.95rem] text-muted" style={delay(120)}>
            <time dateTime={a.publishedAt}>{formatDate(a.publishedAt, lang)}</time>
            <span className="mx-3 inline-block h-px w-5 translate-y-[-3px] bg-current align-middle opacity-50" aria-hidden="true" />
            {readingMinutes(a.t.content)} {t.common.minRead}
          </p>
          <h1 className="display-lg rise mt-3 text-forest-900" style={delay(200)} lang={a.contentLocale}>
            {a.t.title}
          </h1>
          <p className="rise mt-5 max-w-2xl text-[1.12rem] leading-relaxed text-ink-soft" style={delay(300)} lang={a.contentLocale}>
            {a.t.excerpt}
          </p>
        </div>
      </section>

      <article className="bg-paper pb-20 md:pb-28">
        {a.coverImage && (
          <div className="mx-auto -mt-px max-w-5xl px-5 sm:px-8">
            <div className="leaf-shape relative -mt-0 aspect-[16/9] translate-y-[-2.5rem] overflow-hidden bg-paper-3 shadow-[0_30px_60px_-30px_rgba(28,67,38,0.5)] md:translate-y-[-4rem]">
              <Image src={a.coverImage} alt={a.t.coverAlt} fill preload sizes="(min-width: 1024px) 960px, 100vw" quality={85} className="object-cover" />
            </div>
          </div>
        )}
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          {!a.translated && lang !== "bg" && (
            <p className="mb-8 border-l-2 border-honey pl-4 text-[0.98rem] text-muted">{t.common.inBulgarianOnly}</p>
          )}
          <div className="prose-leaf" lang={a.contentLocale} dangerouslySetInnerHTML={{ __html: a.t.content }} />
          <div className="mt-16 flex flex-col gap-6 border-t border-forest-900/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-paper-2">
                <Image src={SITE.portrait} alt="" fill sizes="56px" className="object-cover object-[50%_20%]" />
              </div>
              <div>
                <p className="font-display text-[1.25rem] leading-tight text-forest-900">{SITE.name[lang]}</p>
                <p className="text-[0.95rem] text-muted">{SITE.role[lang]}</p>
              </div>
            </div>
            <LeafLink href={href(lang, "book")} size="sm">
              {t.nav.book}
            </LeafLink>
          </div>
          <p className="mt-10 text-[0.92rem] text-muted">{t.articles.sourceNote}</p>
        </div>
      </article>

      {others.length > 0 && (
        <section className="border-t border-forest-900/10 bg-paper-2 py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="display-md text-forest-900">{t.articles.related}</h2>
              <VineLink href={href(lang, "articles")} className="text-forest-800">
                {t.home.articlesAll}
              </VineLink>
            </div>
            <div className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
              {others.map((o, i) => (
                <div key={o.id} data-reveal style={delay(i * 100)}>
                  <ArticleCard article={o} locale={lang} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <JsonLd
        data={articleJsonLd({
          title: a.t.title,
          description: a.t.seoDescription,
          path: articleHref(lang, a.slug),
          image: a.coverImage ? absoluteUrl(a.coverImage) : absoluteUrl(SITE.portrait),
          published: a.publishedAt,
          modified: a.updatedAt,
          locale: a.contentLocale,
        })}
      />
    </>
  );
}
