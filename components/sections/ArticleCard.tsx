import Image from "next/image";
import Link from "next/link";
import { articleHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localizeArticle, readingMinutes } from "@/lib/store/articles";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

export function ArticleCard({ article, locale, large = false }: { article: Article; locale: Locale; large?: boolean }) {
  const a = localizeArticle(article, locale);
  const t = getDictionary(locale);
  return (
    <article className="group relative">
      <Link href={articleHref(locale, a.slug)} className="block">
        <div className={`leaf-shape-sm relative overflow-hidden bg-paper-3 ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
          {a.coverImage && (
            <Image
              src={a.coverImage}
              alt={a.t.coverAlt}
              fill
              sizes={large ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
              quality={75}
              className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
            />
          )}
        </div>
        <p className="mt-5 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-muted">
          <time dateTime={a.publishedAt}>{formatDate(a.publishedAt, locale)}</time>
          <span className="mx-3 inline-block h-px w-4 translate-y-[-3px] bg-current align-middle opacity-50" aria-hidden="true" />
          {readingMinutes(a.t.content)} {t.common.minRead}
        </p>
        <h3
          className={`mt-3 font-display leading-[1.12] text-forest-900 transition-colors group-hover:text-moss-500 ${
            large ? "text-[2rem] md:text-[2.5rem]" : "text-[1.6rem] md:text-[1.75rem]"
          }`}
        >
          {a.t.title}
        </h3>
        <p className="mt-3 line-clamp-3 text-[0.98rem] leading-relaxed text-ink-soft">{a.t.excerpt}</p>
        {!a.translated && locale !== "bg" && (
          <p className="mt-3 text-[0.8rem] italic text-muted">{t.common.inBulgarianOnly}</p>
        )}
      </Link>
    </article>
  );
}
