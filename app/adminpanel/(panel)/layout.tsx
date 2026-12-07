import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/auth/session";
import { logoutAction } from "@/app/adminpanel/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { SITE } from "@/lib/site";

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function PanelLayout({ children }: LayoutProps<"/adminpanel">) {
  await requireAdmin();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-forest-900 text-paper lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between gap-4 px-5 py-5 lg:block lg:px-7 lg:py-8">
          <Link href="/adminpanel" className="flex items-center gap-3">
            <Image src={SITE.logo} alt="" width={309} height={364} className="h-10 w-auto" />
            <span className="font-display text-[1.25rem] leading-tight">
              Админ
              <br className="hidden lg:block" /> панел
            </span>
          </Link>
          <div className="flex items-center gap-4 lg:hidden">
            <Link href="/" className="text-xs text-sage-300 underline" target="_blank">
              Сайтът
            </Link>
          </div>
        </div>
        <AdminNav />
        <div className="hidden px-7 pb-8 lg:absolute lg:bottom-0 lg:block">
          <Link href="/" target="_blank" className="block text-sm text-sage-300 hover:text-paper">
            Отвори сайта
          </Link>
          <form action={logoutAction} className="mt-3">
            <button type="submit" className="text-sm text-sage-300 hover:text-paper">
              Изход
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex justify-end px-5 pt-4 lg:hidden">
          <form action={logoutAction}>
            <button type="submit" className="text-sm text-muted underline">
              Изход
            </button>
          </form>
        </div>
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
