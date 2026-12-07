import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { leafClass } from "@/components/ui/LeafButton";
import { requireAdmin } from "@/lib/auth/session";
import { readArticles, hasTranslation } from "@/lib/store/articles";
import { articleHref } from "@/lib/i18n/config";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Статии" };

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function ArticlesAdmin() {
  await requireAdmin();
  const articles = await readArticles();
  return (
    <div className="space-y-8">
      <AdminTitle
        title="Статии"
        lead="Пишете на български. Английският превод е по желание: без него статията се показва само в българската версия на сайта."
        action={
          <Link href="/adminpanel/articles/new" className={leafClass("dark", "sm")}>
            <span>Нова статия</span>
            <span className="stem" aria-hidden="true" />
          </Link>
        }
      />
      <Panel>
        {articles.length === 0 ? (
          <p className="text-muted">Все още няма статии.</p>
        ) : (
          <ul className="divide-y divide-forest-900/10">
            {articles.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <Link href={`/adminpanel/articles/${a.id}`} className="font-display text-[1.35rem] leading-tight text-forest-900 hover:text-moss-500">
                    {a.title.bg}
                  </Link>
                  <p className="mt-1 text-[0.85rem] text-muted">
                    {formatDate(a.publishedAt, "bg")}
                    <span className="mx-2">/</span>
                    <span className={a.status === "published" ? "text-moss-500" : "text-clay"}>{a.status === "published" ? "публикувана" : "чернова"}</span>
                    <span className="mx-2">/</span>
                    {hasTranslation(a, "en") ? "с превод на английски" : "само на български"}
                  </p>
                </div>
                <div className="flex items-center gap-5 text-sm">
                  {a.status === "published" && (
                    <Link href={articleHref("bg", a.slug)} target="_blank" className="text-muted underline hover:text-forest-900">
                      Виж в сайта
                    </Link>
                  )}
                  <Link href={`/adminpanel/articles/${a.id}`} className="font-semibold text-forest-800 underline">
                    Редактирай
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
