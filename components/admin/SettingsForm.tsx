"use client";

import { useActionState, useState, type ReactNode } from "react";
import { saveSettingsAction } from "@/app/adminpanel/actions";
import { leafClass } from "@/components/ui/LeafButton";
import { WEEKDAYS, type Settings, type Weekday } from "@/lib/types";

const dayNames: Record<Weekday, string> = {
  mon: "Понеделник",
  tue: "Вторник",
  wed: "Сряда",
  thu: "Четвъртък",
  fri: "Петък",
  sat: "Събота",
  sun: "Неделя",
};

function Section({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <section className="rounded-[3px_28px_3px_28px] bg-paper p-6 ring-1 ring-forest-900/10 sm:p-8">
      <h2 className="font-display text-[1.7rem] leading-tight text-forest-900">{title}</h2>
      {lead && <p className="mt-1 max-w-2xl text-[0.9rem] text-muted">{lead}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="text-[0.75rem] text-muted">{hint}</span>}
    </label>
  );
}

function SmallLink({ onClick, children, danger }: { onClick: () => void; children: ReactNode; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`text-[0.85rem] font-semibold underline ${danger ? "text-clay" : "text-forest-800"}`}>
      {children}
    </button>
  );
}

const rid = () => Math.random().toString(36).slice(2, 8);

export function SettingsForm({ initial }: { initial: Settings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, null);
  const [s, setS] = useState<Settings>(initial);
  const [newDate, setNewDate] = useState("");

  const contact = <K extends keyof Settings["contact"]>(key: K, value: Settings["contact"][K]) => setS((x) => ({ ...x, contact: { ...x.contact, [key]: value } }));
  const contactLoc = (key: "street" | "office" | "city", l: "bg" | "en", value: string) =>
    setS((x) => ({ ...x, contact: { ...x.contact, [key]: { ...x.contact[key], [l]: value } } }));
  const booking = <K extends keyof Settings["booking"]>(key: K, value: Settings["booking"][K]) => setS((x) => ({ ...x, booking: { ...x.booking, [key]: value } }));
  const num = (v: string) => (v === "" ? 0 : Number(v));

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="payload" value={JSON.stringify(s)} />

      <Section title="Контакти" lead="Показват се в сайта, в имейлите и в данните за Google.">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Телефон">
            <input className="input" value={s.contact.phone} onChange={(e) => contact("phone", e.target.value)} />
          </Field>
          <Field label="Имейл за клиенти">
            <input className="input" type="email" value={s.contact.email} onChange={(e) => contact("email", e.target.value)} />
          </Field>
          <Field
            label="Имейли за известия"
            hint="Тук пристигат новите часове и съобщенията от сайта. Може няколко адреса, разделени със запетая. Отговорите на клиентите отиват на първия."
            className="sm:col-span-2"
          >
            <input className="input" type="text" inputMode="email" value={s.contact.notifyEmail} onChange={(e) => contact("notifyEmail", e.target.value)} />
          </Field>
          <Field label="Улица (BG)">
            <input className="input" value={s.contact.street.bg} onChange={(e) => contactLoc("street", "bg", e.target.value)} />
          </Field>
          <Field label="Улица (EN)">
            <input className="input" value={s.contact.street.en} onChange={(e) => contactLoc("street", "en", e.target.value)} />
          </Field>
          <Field label="Етаж, кабинет (BG)">
            <input className="input" value={s.contact.office.bg} onChange={(e) => contactLoc("office", "bg", e.target.value)} />
          </Field>
          <Field label="Етаж, кабинет (EN)">
            <input className="input" value={s.contact.office.en} onChange={(e) => contactLoc("office", "en", e.target.value)} />
          </Field>
          <Field label="Град (BG)">
            <input className="input" value={s.contact.city.bg} onChange={(e) => contactLoc("city", "bg", e.target.value)} />
          </Field>
          <Field label="Град (EN)">
            <input className="input" value={s.contact.city.en} onChange={(e) => contactLoc("city", "en", e.target.value)} />
          </Field>
          <Field label="Пощенски код">
            <input className="input" value={s.contact.postalCode} onChange={(e) => contact("postalCode", e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Ширина (карта)">
              <input className="input" type="number" step="0.000001" value={s.contact.lat} onChange={(e) => contact("lat", num(e.target.value))} />
            </Field>
            <Field label="Дължина (карта)">
              <input className="input" type="number" step="0.000001" value={s.contact.lng} onChange={(e) => contact("lng", num(e.target.value))} />
            </Field>
          </div>
        </div>
        <p className="mt-4 text-[0.8rem] text-muted">Координатите на пина можете да копирате от Google Maps: десен бутон върху сградата, после първия ред с числата.</p>
      </Section>

      <Section title="Социални мрежи" lead="Оставете празно, ако нямате профил. Линковете трябва да започват с https://">
        <div className="grid gap-6 sm:grid-cols-2">
          {(Object.keys(s.social) as Array<keyof Settings["social"]>).map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <input className="input" value={s.social[k]} placeholder="https://" onChange={(e) => setS((x) => ({ ...x, social: { ...x.social, [k]: e.target.value.trim() } }))} />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Цени и видове консултации" lead="Отбелязаните като „за записване“ се предлагат в календара за онлайн записване, с посочената продължителност.">
        <div className="space-y-6">
          {s.prices.map((p, i) => {
            const update = (patch: Partial<typeof p>) => setS((x) => ({ ...x, prices: x.prices.map((q, j) => (j === i ? { ...q, ...patch } : q)) }));
            return (
              <div key={p.id} className="grid gap-4 border-b border-forest-900/10 pb-6 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Име (BG)" className="lg:col-span-2">
                  <input className="input" value={p.name.bg} onChange={(e) => update({ name: { ...p.name, bg: e.target.value } })} />
                </Field>
                <Field label="Име (EN)" className="lg:col-span-2">
                  <input className="input" value={p.name.en} onChange={(e) => update({ name: { ...p.name, en: e.target.value } })} />
                </Field>
                <Field label="Описание (BG)" className="lg:col-span-2">
                  <input className="input" value={p.note.bg} onChange={(e) => update({ note: { ...p.note, bg: e.target.value } })} />
                </Field>
                <Field label="Описание (EN)" className="lg:col-span-2">
                  <input className="input" value={p.note.en} onChange={(e) => update({ note: { ...p.note, en: e.target.value } })} />
                </Field>
                <Field label={`Цена (${s.currency})`}>
                  <input className="input" type="number" min={0} step="0.5" value={p.price} onChange={(e) => update({ price: num(e.target.value) })} />
                </Field>
                <Field label="Продължителност (мин.)">
                  <input className="input" type="number" min={15} step={5} value={p.durationMin} onChange={(e) => update({ durationMin: num(e.target.value) })} />
                </Field>
                <label className="check self-end pb-2">
                  <input type="checkbox" checked={p.bookable} onChange={(e) => update({ bookable: e.target.checked })} />
                  <span>За онлайн записване</span>
                </label>
                <div className="self-end pb-2 text-right">
                  <SmallLink danger onClick={() => setS((x) => ({ ...x, prices: x.prices.filter((_, j) => j !== i) }))}>
                    Премахни
                  </SmallLink>
                </div>
              </div>
            );
          })}
          <SmallLink
            onClick={() =>
              setS((x) => ({
                ...x,
                prices: [...x.prices, { id: `p_${rid()}`, name: { bg: "", en: "" }, note: { bg: "", en: "" }, price: 0, durationMin: 60, bookable: false }],
              }))
            }
          >
            Добави цена
          </SmallLink>
          <Field label="Валута (символ)" className="max-w-[10rem]">
            <input className="input" value={s.currency} onChange={(e) => setS((x) => ({ ...x, currency: e.target.value }))} />
          </Field>
        </div>
      </Section>

      <Section title="Онлайн записване" lead="Работно време по дни. Свободните часове се изчисляват от него, като се махат заетите събития от Google Календар.">
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <label className="check">
            <input type="checkbox" checked={s.booking.enabled} onChange={(e) => booking("enabled", e.target.checked)} />
            <span>Онлайн записването е включено</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={s.booking.allowOffice} onChange={(e) => booking("allowOffice", e.target.checked)} />
            <span>Срещи в кабинета</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={s.booking.allowOnline} onChange={(e) => booking("allowOnline", e.target.checked)} />
            <span>Онлайн срещи</span>
          </label>
        </div>

        <div className="mt-8 divide-y divide-forest-900/10 border-y border-forest-900/10">
          {WEEKDAYS.map((d) => {
            const windows = s.booking.weekly[d] ?? [];
            const setWindows = (next: typeof windows) => booking("weekly", { ...s.booking.weekly, [d]: next });
            return (
              <div key={d} className="grid gap-3 py-4 sm:grid-cols-[9rem_1fr]">
                <p className="pt-2 font-semibold text-forest-900">{dayNames[d]}</p>
                <div className="space-y-2">
                  {windows.length === 0 && <p className="pt-2 text-[0.9rem] text-muted">почивен ден</p>}
                  {windows.map((w, i) => (
                    <div key={i} className="flex flex-wrap items-center gap-3">
                      <input
                        type="time"
                        className="input w-32"
                        value={w.start}
                        aria-label={`${dayNames[d]} начало`}
                        onChange={(e) => setWindows(windows.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))}
                      />
                      <span className="text-muted">до</span>
                      <input
                        type="time"
                        className="input w-32"
                        value={w.end}
                        aria-label={`${dayNames[d]} край`}
                        onChange={(e) => setWindows(windows.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))}
                      />
                      <SmallLink danger onClick={() => setWindows(windows.filter((_, j) => j !== i))}>
                        Махни
                      </SmallLink>
                    </div>
                  ))}
                  <SmallLink onClick={() => setWindows([...windows, { start: "09:00", end: "17:00" }])}>Добави интервал</SmallLink>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Стъпка между часовете (мин.)" hint="60 = кръгли часове">
            <input className="input" type="number" min={15} step={15} value={s.booking.slotStepMin} onChange={(e) => booking("slotStepMin", num(e.target.value))} />
          </Field>
          <Field label="Почивка между срещи (мин.)">
            <input className="input" type="number" min={0} step={5} value={s.booking.bufferMin} onChange={(e) => booking("bufferMin", num(e.target.value))} />
          </Field>
          <Field label="Най-рано след (часа)" hint="Минимално време преди срещата">
            <input className="input" type="number" min={0} value={s.booking.minNoticeHours} onChange={(e) => booking("minNoticeHours", num(e.target.value))} />
          </Field>
          <Field label="Записване до (дни напред)">
            <input className="input" type="number" min={1} value={s.booking.horizonDays} onChange={(e) => booking("horizonDays", num(e.target.value))} />
          </Field>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Вечер след (час)" hint="Който записва след този час, не може да вземе ранен сутрешен час. Празно = изключено.">
            <input className="input" type="time" value={s.booking.nightAfter} onChange={(e) => booking("nightAfter", e.target.value)} />
          </Field>
          <Field label="На сутринта най-рано от" hint="Например 21:00 и 10:00: записване в 22:00 вечерта дава часове от 10:00 на другия ден.">
            <input className="input" type="time" value={s.booking.morningFrom} onChange={(e) => booking("morningFrom", e.target.value)} />
          </Field>
        </div>

        <div className="mt-8">
          <p className="label text-[0.95rem] font-semibold text-muted">Почивни дни и отпуск</p>
          <p className="mt-1 text-[0.85rem] text-muted">В тези дати не се предлагат часове. Може и просто да добавите събитие „цял ден“ в Google Календар.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {s.booking.blockedDates.map((d) => (
              <span key={d} className="inline-flex items-center gap-2 rounded-[2px_12px_2px_12px] bg-paper-2 px-3 py-1.5 text-[0.9rem] tabular-nums">
                {d}
                <button type="button" className="text-clay" aria-label={`Махни ${d}`} onClick={() => booking("blockedDates", s.booking.blockedDates.filter((x) => x !== d))}>
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <input type="date" className="input w-44" value={newDate} onChange={(e) => setNewDate(e.target.value)} aria-label="Нова почивна дата" />
            <SmallLink
              onClick={() => {
                if (newDate && !s.booking.blockedDates.includes(newDate)) booking("blockedDates", [...s.booking.blockedDates, newDate].sort());
                setNewDate("");
              }}
            >
              Добави дата
            </SmallLink>
          </div>
        </div>
      </Section>

      <Section title="Причини за посещение" lead="Списъкът, от който клиентът избира при записване.">
        <div className="space-y-3">
          {s.reasons.map((r, i) => {
            const update = (l: "bg" | "en", v: string) => setS((x) => ({ ...x, reasons: x.reasons.map((q, j) => (j === i ? { ...q, label: { ...q.label, [l]: v } } : q)) }));
            return (
              <div key={r.id} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <input className="input" value={r.label.bg} onChange={(e) => update("bg", e.target.value)} aria-label="Причина (BG)" placeholder="Български" />
                <input className="input" value={r.label.en} onChange={(e) => update("en", e.target.value)} aria-label="Причина (EN)" placeholder="English" />
                <SmallLink danger onClick={() => setS((x) => ({ ...x, reasons: x.reasons.filter((_, j) => j !== i) }))}>
                  Махни
                </SmallLink>
              </div>
            );
          })}
          <SmallLink onClick={() => setS((x) => ({ ...x, reasons: [...x.reasons, { id: `r_${rid()}`, label: { bg: "", en: "" } }] }))}>Добави причина</SmallLink>
        </div>
      </Section>

      <Section title="Google" lead="Кодът за потвърждение от Google Search Console (само стойността на content).">
        <Field label="Google Search Console">
          <input className="input" value={s.seo.googleVerification} onChange={(e) => setS((x) => ({ ...x, seo: { googleVerification: e.target.value.trim() } }))} />
        </Field>
      </Section>

      <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-6 border-t border-forest-900/10 bg-paper-2/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <button type="submit" className={leafClass("dark")} disabled={pending}>
          <span>{pending ? "Запазване" : "Запазете промените"}</span>
        </button>
        {state?.error && (
          <p className="field-error" role="alert">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="text-[0.92rem] text-moss-500" role="status">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
