import type { ReactNode } from "react";

export function AdminTitle({ title, lead, action }: { title: string; lead?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 border-b border-forest-900/10 pb-6">
      <div>
        <h1 className="font-display text-[2.4rem] leading-tight text-forest-900">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-[0.95rem] text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[3px_28px_3px_28px] bg-paper p-6 shadow-[0_1px_0_rgba(28,67,38,0.06)] ring-1 ring-forest-900/8 sm:p-8 ${className}`}>
      {title && <h2 className="mb-5 font-display text-[1.6rem] leading-tight text-forest-900">{title}</h2>}
      {children}
    </section>
  );
}

export function Status({ ok, label, hint }: { ok: boolean; label: string; hint: string }) {
  return (
    <li className="flex gap-4 py-3">
      <span className={`mt-1.5 block h-3 w-3 shrink-0 rounded-[0_70%_0_70%] ${ok ? "bg-moss-500" : "bg-clay"}`} aria-hidden="true" />
      <span>
        <span className="block font-semibold text-forest-900">
          {label}: {ok ? "активно" : "не е настроено"}
        </span>
        <span className="mt-0.5 block text-[0.88rem] leading-relaxed text-muted">{hint}</span>
      </span>
    </li>
  );
}
