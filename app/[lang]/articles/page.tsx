import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { ArticleCard } from "@/components/sections/ArticleCard";
import { CtaBand } from "@/components/sections/CtaBand";
import { href, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { getPublishedArticles } from "@/lib/store/articles";
import { getSettings } from "@/lib/store/settings";
import { buildMetadata, pageAlternates } from "@/lib/seo";
import { delay } from "@/lib/style";

export async function generateMetadata({ params }: PageProps<"/[lang]/articles">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return buildMetadata({
    locale: lang,
    title: lang === "bg" ? "Статии за психология и психично здраве" : "Articles on psychology and mental health",
    description: t.articles.lead,
    path: href(lang, "articles"),
    alternates: pageAlternates("articles"),
  });
}

export default async function ArticlesPage({ params }: PageProps<"/[lang]/articles">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [articles, settings] = await Promise.all([getPublishedArticles(), getSettings()]);
  const [first, ...rest] = articles;
  const crumbs = [
    { name: t.common.breadcrumbHome, path: href(lang, "home") },
    { name: t.nav.articles, path: href(lang, "articles") },
  ];

  return (
    <>
      <PageHero eyebrow={t.articles.eyebrow} title={t.articles.title} lead={t.articles.lead} crumbs={crumbs} compact />
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {!first && <p className="text-[1.05rem] text-ink-soft">{t.articles.empty}</p>}
          {first && (
            <div data-reveal>
              <ArticleCard article={first} locale={lang} large />
            </div>
          )}
          {rest.length > 0 && (
            <div className="mt-20 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((a, i) => (
                <div key={a.id} data-reveal style={delay((i % 3) * 110)}>
                  <ArticleCard article={a} locale={lang} />
                </div>
              ))}
            </div>
          )}
          <p className="mt-20 border-t border-forest-900/10 pt-6 text-[0.85rem] italic text-muted">{t.articles.sourceNote}</p>
        </div>
      </section>
      <CtaBand locale={lang} settings={settings} />
    </>
  );
}
