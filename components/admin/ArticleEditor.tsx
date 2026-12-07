"use client";

import { useActionState, useState } from "react";
import { saveArticleAction } from "@/app/adminpanel/actions";
import { leafClass } from "@/components/ui/LeafButton";
import { slugify } from "@/lib/format";
import type { Article } from "@/lib/types";
import { RichEditor } from "./RichEditor";
import { uploadImage } from "./upload";

type Lang = "bg" | "en";
const empty = { bg: "", en: "" };

function Counter({ value, max }: { value: string; max: number }) {
  const n = value.length;
  return <span className={`text-[0.75rem] tabular-nums ${n > max ? "text-clay" : "text-muted"}`}>{n} / {max}</span>;
}

export function ArticleEditor({ article, today }: { article?: Article; today: string }) {
  const [state, action, pending] = useActionState(saveArticleAction, null);
  const [lang, setLang] = useState<Lang>("bg");
  const [slugTouched, setSlugTouched] = useState(Boolean(article));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [data, setData] = useState({
    id: article?.id ?? "",
    slug: article?.slug ?? "",
    status: article?.status ?? ("published" as Article["status"]),
    publishedAt: article?.publishedAt.slice(0, 10) ?? today,
    coverImage: article?.coverImage ?? "",
    coverAlt: article?.coverAlt ?? empty,
    title: article?.title ?? empty,
    excerpt: article?.excerpt ?? empty,
    content: article?.content ?? empty,
    seoTitle: article?.seoTitle ?? empty,
    seoDescription: article?.seoDescription ?? empty,
    tags: article?.tags.join(", ") ?? "",
  });

  const setLoc = (key: "title" | "excerpt" | "content" | "seoTitle" | "seoDescription" | "coverAlt", l: Lang, value: string) =>
    setData((d) => {
      const next = { ...d, [key]: { ...d[key], [l]: value } };
      if (key === "title" && l === "bg" && !slugTouched) next.slug = slugify(value);
      return next;
    });

  const onCover = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadImage(file);
      setData((d) => ({ ...d, coverImage: url }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Качването не успя.");
    } finally {
      setUploading(false);
    }
  };

  const seoTitle = data.seoTitle[lang] || data.title[lang];
  const seoDesc = data.seoDescription[lang] || data.excerpt[lang];
  const previewPath = `${lang === "en" ? "/en/articles/" : "/statii/"}${data.slug || "..."}`;

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <input type="hidden" name="payload" value={JSON.stringify(data)} />

      <div className="min-w-0 space-y-6">
        <div className="flex gap-6 border-b border-forest-900/10" role="tablist" aria-label="Език">
          {(["bg", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={lang === l}
              onClick={() => setLang(l)}
              className={`-mb-px border-b-2 pb-3 text-[0.95rem] font-semibold transition-colors ${
                lang === l ? "border-forest-800 text-forest-900" : "border-transparent text-muted hover:text-forest-900"
              }`}
            >
              {l === "bg" ? "Български" : "English (по желание)"}
            </button>
          ))}
        </div>

        <div className="field">
          <label htmlFor="title">Заглавие {lang === "bg" ? "" : "(EN)"}</label>
          <input
            id="title"
            className="input font-display text-[1.6rem]"
            value={data.title[lang]}
            onChange={(e) => setLoc("title", lang, e.target.value)}
            placeholder={lang === "bg" ? "Заглавие на статията" : "Article title"}
            maxLength={200}
          />
        </div>
        <div className="field">
          <label htmlFor="excerpt">
            Кратко описание <Counter value={data.excerpt[lang]} max={300} />
          </label>
          <textarea
            id="excerpt"
            className="input"
            rows={3}
            value={data.excerpt[lang]}
            onChange={(e) => setLoc("excerpt", lang, e.target.value)}
            placeholder="Едно-две изречения, които се показват в списъка със статии"
            maxLength={400}
          />
        </div>
        <div className="field">
          <span className="label">Текст</span>
          <RichEditor
            key={lang}
            label={`Текст на статията (${lang === "bg" ? "български" : "английски"})`}
            value={data.content[lang]}
            onChange={(html) => setLoc("content", lang, html)}
            placeholder={lang === "bg" ? "Започнете да пишете тук..." : "Start writing here..."}
          />
        </div>

        <details className="rounded-[3px_22px_3px_22px] bg-paper p-5 ring-1 ring-forest-900/10 sm:p-6" open={Boolean(data.seoTitle[lang] || data.seoDescription[lang])}>
          <summary className="cursor-pointer font-semibold text-forest-900">Настройки за Google (по желание)</summary>
          <div className="mt-6 space-y-6">
            <div className="field">
              <label htmlFor="seoTitle">
                Заглавие в Google <Counter value={seoTitle} max={60} />
              </label>
              <input id="seoTitle" className="input" value={data.seoTitle[lang]} onChange={(e) => setLoc("seoTitle", lang, e.target.value)} placeholder={data.title[lang]} maxLength={120} />
            </div>
            <div className="field">
              <label htmlFor="seoDescription">
                Описание в Google <Counter value={seoDesc} max={160} />
              </label>
              <textarea
                id="seoDescription"
                className="input"
                rows={2}
                value={data.seoDescription[lang]}
                onChange={(e) => setLoc("seoDescription", lang, e.target.value)}
                placeholder={data.excerpt[lang]}
                maxLength={200}
              />
            </div>
            <div className="rounded-[2px_14px_2px_14px] bg-paper-2 p-4">
              <p className="text-[0.75rem] uppercase tracking-[0.14em] text-muted">Преглед в търсачката</p>
              <p className="mt-2 truncate text-[0.8rem] text-ink-soft">{previewPath}</p>
              <p className="truncate text-[1.1rem] text-[#1a0dab]">{seoTitle || "Заглавие"}</p>
              <p className="line-clamp-2 text-[0.85rem] text-ink-soft">{seoDesc || "Описание"}</p>
            </div>
          </div>
        </details>
      </div>

      <aside className="space-y-6">
        <div className="space-y-6 rounded-[3px_22px_3px_22px] bg-paper p-5 ring-1 ring-forest-900/10 lg:sticky lg:top-6">
          <div className="field">
            <label htmlFor="status">Състояние</label>
            <select id="status" className="input" value={data.status} onChange={(e) => setData({ ...data, status: e.target.value as Article["status"] })}>
              <option value="published">Публикувана</option>
              <option value="draft">Чернова (не се вижда в сайта)</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="publishedAt">Дата</label>
            <input id="publishedAt" type="date" className="input" value={data.publishedAt} onChange={(e) => setData({ ...data, publishedAt: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="slug">Адрес (slug)</label>
            <input
              id="slug"
              className="input font-mono text-[0.9rem]"
              value={data.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setData({ ...data, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") });
              }}
              maxLength={90}
            />
            <p className="text-[0.75rem] text-muted">Латиница, без интервали. Попълва се автоматично от заглавието.</p>
          </div>

          <div className="field">
            <span className="label">Основна снимка</span>
            {data.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.coverImage} alt="" className="aspect-[16/10] w-full rounded-[2px_18px_2px_18px] object-cover" />
            ) : (
              <div className="grid aspect-[16/10] place-items-center rounded-[2px_18px_2px_18px] bg-paper-2 text-[0.85rem] text-muted">Няма снимка</div>
            )}
            <label className="mt-2 inline-flex cursor-pointer text-[0.85rem] font-semibold text-forest-800 underline">
              {uploading ? "Качване..." : "Качете снимка"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onCover(e.target.files?.[0])} />
            </label>
            {uploadError && <p className="field-error">{uploadError}</p>}
            <input
              className="input text-[0.85rem]"
              value={data.coverImage}
              onChange={(e) => setData({ ...data, coverImage: e.target.value })}
              placeholder="или поставете адрес https://..."
              aria-label="Адрес на снимката"
            />
            <input
              className="input text-[0.85rem]"
              value={data.coverAlt[lang]}
              onChange={(e) => setLoc("coverAlt", lang, e.target.value)}
              placeholder={lang === "bg" ? "Описание на снимката" : "Image description (EN)"}
              aria-label="Описание на снимката"
            />
          </div>

          <div className="field">
            <label htmlFor="tags">Ключови думи</label>
            <input id="tags" className="input text-[0.9rem]" value={data.tags} onChange={(e) => setData({ ...data, tags: e.target.value })} placeholder="тревожност, родителство" />
          </div>

          {state?.error && (
            <p className="field-error" role="alert">
              {state.error}
            </p>
          )}
          {state?.ok && (
            <p className="text-[0.9rem] text-moss-500" role="status">
              {state.message}
            </p>
          )}
          <button type="submit" className={leafClass("dark", "md", "w-full justify-between")} disabled={pending || uploading}>
            <span>{pending ? "Запазване" : "Запазете"}</span>
            <span className="stem" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </form>
  );
}
