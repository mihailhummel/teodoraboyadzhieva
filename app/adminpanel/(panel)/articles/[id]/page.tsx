import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { AdminTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { requireAdmin } from "@/lib/auth/session";
import { readArticles } from "@/lib/store/articles";
import { deleteArticleAction } from "@/app/adminpanel/actions";
import { articleHref } from "@/lib/i18n/config";

export const metadata: Metadata = { title: "Редакция на статия" };

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function EditArticlePage({ params, searchParams }: PageProps<"/adminpanel/articles/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { created } = await searchParams;
  const article = (await readArticles()).find((a) => a.id === id);
  if (!article) notFound();
  return (
    <div className="space-y-8">
      <AdminTitle
        title="Редакция на статия"
        action={
          <div className="flex items-center gap-6 text-sm">
            {article.status === "published" && (
              <Link href={articleHref("bg", article.slug)} target="_blank" className="underline">
                Виж в сайта
              </Link>
            )}
            <form action={deleteArticleAction}>
              <input type="hidden" name="id" value={article.id} />
              <ConfirmButton className="text-clay underline" message="Сигурни ли сте, че искате да изтриете статията? Това не може да бъде върнато.">
                Изтрий
              </ConfirmButton>
            </form>
          </div>
        }
      />
      {created && <p className="rounded-[2px_16px_2px_16px] bg-sage-100 px-4 py-3 text-[0.95rem] text-forest-900">Статията е създадена.</p>}
      <ArticleEditor article={article} today={article.publishedAt.slice(0, 10)} />
    </div>
  );
}
