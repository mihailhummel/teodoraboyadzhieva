import type { Metadata } from "next";
import { AdminTitle, EmailDelivery, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { requireAdmin } from "@/lib/auth/session";
import { readMessages } from "@/lib/store/records";
import { deleteMessageAction, toggleMessageAction } from "@/app/adminpanel/actions";
import { formatPhone, telHref } from "@/lib/format";

export const metadata: Metadata = { title: "Съобщения" };

// Private, per-request admin screen (session cookie + clock): navigations are allowed to block.
export const instant = false;

export default async function MessagesAdmin() {
  await requireAdmin();
  const messages = await readMessages();
  const fmt = new Intl.DateTimeFormat("bg-BG", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Sofia" });
  return (
    <div className="space-y-8">
      <AdminTitle title="Съобщения" lead="Съобщенията от формата за контакт. Всяко пристига и на имейла за известия, а подателят получава потвърждение с копие на съобщението си." />
      <Panel>
        {messages.length === 0 ? (
          <p className="text-muted">Няма съобщения.</p>
        ) : (
          <ul className="divide-y divide-forest-900/10">
            {messages.map((m) => (
              <li key={m.id} className="py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="flex items-center gap-3 font-display text-[1.3rem] text-forest-900">
                      {!m.read && <span className="block h-2.5 w-2.5 rounded-[0_70%_0_70%] bg-honey" aria-label="непрочетено" />}
                      {m.name}
                    </p>
                    <p className="text-[0.85rem] text-muted">{fmt.format(new Date(m.createdAt))}</p>
                  </div>
                  <div className="flex items-center gap-5 text-sm">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent("Отговор от Теодора Бояджиева")}`} className="font-semibold text-forest-800 underline">
                      Отговорете
                    </a>
                    <form action={toggleMessageAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                      <button type="submit" className="text-muted underline">
                        {m.read ? "Непрочетено" : "Прочетено"}
                      </button>
                    </form>
                    <form action={deleteMessageAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <ConfirmButton className="text-clay underline" message="Да изтрия ли съобщението окончателно?">
                        Изтрий
                      </ConfirmButton>
                    </form>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-[0.98rem] leading-relaxed text-ink-soft">{m.message}</p>
                <EmailDelivery client={m.clientEmailStatus} doctor={m.doctorEmailStatus} />
                <p className="mt-2 text-[0.9rem]">
                  <a href={`mailto:${m.email}`} className="break-all underline">
                    {m.email}
                  </a>
                  {m.phone && (
                    <>
                      <span className="mx-2 text-muted">/</span>
                      <a href={telHref(m.phone)} className="underline">
                        {formatPhone(m.phone)}
                      </a>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
