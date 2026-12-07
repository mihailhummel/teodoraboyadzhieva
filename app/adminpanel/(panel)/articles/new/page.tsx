import type { Metadata } from "next";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { AdminTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Нова статия" };

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function NewArticlePage() {
  await requireAdmin();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="space-y-8">
      <AdminTitle title="Нова статия" />
      <ArticleEditor today={today} />
    </div>
  );
}
