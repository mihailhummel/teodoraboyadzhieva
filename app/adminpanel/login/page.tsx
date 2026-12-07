import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminPasswordState, isAdmin } from "@/lib/auth/session";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Вход" };

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function LoginPage() {
  if (await isAdmin()) redirect("/adminpanel");
  const state = adminPasswordState();
  return (
    <main className="grid min-h-screen place-items-center bg-forest-900 px-5 py-16">
      <div className="w-full max-w-sm rounded-[4px_40px_4px_40px] bg-paper p-8 shadow-2xl sm:p-10">
        <Image src={SITE.logo} alt="" width={309} height={364} className="h-14 w-auto" />
        <h1 className="mt-6 font-display text-[2rem] leading-tight text-forest-900">Админ панел</h1>
        <p className="mt-2 text-sm text-muted">Статии, часове, съобщения и данни на сайта.</p>
        {!state.configured ? (
          <p className="mt-8 text-sm leading-relaxed text-clay">
            Входът е изключен, защото не е зададена парола. Добавете променливата ADMIN_PASSWORD в настройките на хостинга.
          </p>
        ) : (
          <>
            <LoginForm />
            {state.devDefault && (
              <p className="mt-6 text-xs leading-relaxed text-muted">
                Режим за разработка: паролата по подразбиране е „teodora-admin“. В продукция задайте ADMIN_PASSWORD.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
