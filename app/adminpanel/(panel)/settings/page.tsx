import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth/session";
import { readSettings } from "@/lib/store/settings";

export const metadata: Metadata = { title: "Данни на сайта" };

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await readSettings();
  return (
    <div className="space-y-8">
      <AdminTitle title="Данни на сайта" lead="Промените се появяват в сайта веднага след запазване." />
      <SettingsForm initial={settings} />
    </div>
  );
}
