"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { leafClass } from "@/components/ui/LeafButton";

export type BookingType = { id: string; name: string; durationMin: number; priceLabel: string };
export type BookingReasonOption = { id: string; label: string };
type Format = "office" | "online";
type Stage = "pick" | "details" | "done";
type MonthData = { first: string; last: string; days: Record<string, string[]> };
type FieldErrors = Partial<Record<"name" | "email" | "phone" | "reasonId" | "consent", string>>;

type Props = {
  locale: Locale;
  types: BookingType[];
  reasons: BookingReasonOption[];
  allowOffice: boolean;
  allowOnline: boolean;
  timezone: string;
  officeAddress: string;
  privacyHref: string;
  viberHref: string;
  initialType?: string;
  t: Dictionary["booking"];
  f: Dictionary["form"];
  minutesLabel: string;
};

const pad = (n: number) => String(n).padStart(2, "0");
const ymdOf = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

function todayInZone(timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function BookingWidget(props: Props) {
  const { locale, types, reasons, allowOffice, allowOnline, timezone, officeAddress, privacyHref, t, f, minutesLabel } = props;
  const intl = locale === "bg" ? "bg-BG" : "en-GB";
  const rootRef = useRef<HTMLDivElement>(null);

  const [typeId, setTypeId] = useState(() => (types.some((x) => x.id === props.initialType) ? props.initialType! : types[0]?.id));
  const [format, setFormat] = useState<Format>(allowOffice ? "office" : "online");
  const [month, setMonth] = useState<{ y: number; m: number } | null>(null);
  const [today, setToday] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, MonthData>>({});
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("pick");
  const [mStep, setMStep] = useState<"type" | "time">("type");
  const [showNote, setShowNote] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState({ name: "", phone: "", email: "", reasonId: "", note: "", firstVisit: true, consent: false, website: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookedEmail, setBookedEmail] = useState("");
  const [booked, setBooked] = useState<Array<{ label: string; value: string }>>([]);
  const [drawn, setDrawn] = useState(false);

  const type = types.find((x) => x.id === typeId) ?? types[0];
  const monthKey = month ? `${month.y}-${pad(month.m)}` : null;
  const cacheKey = monthKey && typeId ? `${typeId}:${monthKey}` : null;
  const data = cacheKey ? cache[cacheKey] : undefined;

  // Dates depend on the visitor's clock, so they are only computed after mount.
  useEffect(() => {
    const now = todayInZone(timezone);
    setToday(now);
    setMonth({ y: Number(now.slice(0, 4)), m: Number(now.slice(5, 7)) });
  }, [timezone]);

  const cacheRef = useRef<Record<string, MonthData>>({});
  const inflight = useRef(new Set<string>());
  const load = useCallback(async (key: string, id: string, mk: string, force = false) => {
    if ((!force && cacheRef.current[key]) || inflight.current.has(key)) return;
    inflight.current.add(key);
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch(`/api/booking/availability?type=${encodeURIComponent(id)}&month=${mk}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as MonthData;
      cacheRef.current[key] = json;
      setCache((c) => ({ ...c, [key]: json }));
    } catch {
      setLoadError(true);
    } finally {
      inflight.current.delete(key);
      setLoading(inflight.current.size > 0);
    }
  }, []);

  useEffect(() => {
    if (cacheKey && monthKey && typeId) void load(cacheKey, typeId, monthKey);
  }, [cacheKey, monthKey, typeId, load]);

  // Keep the selected day meaningful when the month or type changes.
  useEffect(() => {
    if (!data) return;
    const available = Object.keys(data.days).sort();
    if (day && data.days[day]?.length) {
      if (slot && !data.days[day].includes(slot)) setSlot(null);
      return;
    }
    if (day && monthKey && !day.startsWith(monthKey)) return;
    setDay(available[0] ?? null);
    setSlot(null);
  }, [data, day, slot, monthKey]);

  const firstMonthKey = today?.slice(0, 7);
  const canPrev = Boolean(monthKey && firstMonthKey && monthKey > firstMonthKey);
  const canNext = Boolean(monthKey && (!data || data.last.slice(0, 7) > monthKey));

  const shiftMonth = (delta: number) => {
    if (!month) return;
    const d = new Date(Date.UTC(month.y, month.m - 1 + delta, 1));
    setMonth({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 });
    setDay(null);
    setSlot(null);
  };

  const grid = useMemo(() => {
    if (!month) return [];
    const first = new Date(Date.UTC(month.y, month.m - 1, 1));
    const daysInMonth = new Date(Date.UTC(month.y, month.m, 0)).getUTCDate();
    const lead = (first.getUTCDay() + 6) % 7;
    const cells: Array<string | null> = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(ymdOf(month.y, month.m, d));
    while (cells.length % 7) cells.push(null);
    return cells;
  }, [month]);

  const fmtTime = (iso: string) => new Intl.DateTimeFormat(intl, { hour: "2-digit", minute: "2-digit", timeZone: timezone }).format(new Date(iso));
  const fmtDay = (ymd: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) =>
    new Intl.DateTimeFormat(intl, { ...opts, timeZone: "UTC" }).format(new Date(`${ymd}T12:00:00Z`));
  const monthLabel = month ? capitalize(new Intl.DateTimeFormat(intl, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(month.y, month.m - 1, 15)))) : "";

  const slots = day && data ? data.days[day] ?? [] : [];
  const monthHasSlots = data ? Object.keys(data.days).length > 0 : true;

  const scrollToTop = () => {
    const el = rootRef.current;
    if (!el) return;
    // Land the panel just under the fixed header. On phones every step is aligned, so the whole step is in view.
    const top = el.getBoundingClientRect().top;
    const offset = (document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0) + 8;
    const phone = window.matchMedia("(max-width: 63.99rem)").matches;
    if (top < offset - 2 || (phone && top > offset + 2)) window.scrollTo({ top: window.scrollY + top - offset });
  };

  const goDetails = () => {
    if (!slot) return;
    setStage("details");
    setNotice(null);
    requestAnimationFrame(scrollToTop);
  };

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (form.name.trim().length < 3) e.name = f.required;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = form.email.trim() ? f.invalidEmail : f.required;
    const digits = form.phone.replace(/\D/g, "");
    if (!form.phone.trim()) e.phone = f.required;
    else if (digits.length < 8 || digits.length > 15 || !/^[+\d\s()-]+$/.test(form.phone.trim())) e.phone = f.invalidPhone;
    if (!form.reasonId) e.reasonId = f.required;
    if (!form.consent) e.consent = f.consentRequired;
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!slot || !type) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const firstKey = Object.keys(e)[0];
      document.getElementById(`bk-${firstKey}`)?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          typeId: type.id,
          format,
          start: slot,
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          reasonId: form.reasonId,
          note: form.note.trim(),
          firstVisit: form.firstVisit,
          consent: form.consent,
          website: form.website,
          locale,
        }),
      });
      if (res.ok) {
        setBookedEmail(form.email.trim());
        setBooked(summaryRows);
        setStage("done");
        if (cacheKey && monthKey) void load(cacheKey, type.id, monthKey, true);
        requestAnimationFrame(scrollToTop);
        return;
      }
      if (res.status === 409) {
        setStage("pick");
        setSlot(null);
        setNotice(t.slotTaken);
        if (cacheKey && monthKey) void load(cacheKey, type.id, monthKey, true);
        return;
      }
      if (res.status === 429) {
        setSubmitError(f.rateLimited);
        return;
      }
      if (res.status === 400) {
        const json = (await res.json().catch(() => ({}))) as { fields?: string[] };
        if (json.fields?.length) {
          const mapped: FieldErrors = {};
          for (const k of json.fields) if (k in { name: 1, email: 1, phone: 1, reasonId: 1, consent: 1 }) mapped[k as keyof FieldErrors] = k === "consent" ? f.consentRequired : f.required;
          setErrors(mapped);
        }
      }
      setSubmitError(t.error);
    } catch {
      setSubmitError(t.error);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setDrawn(false);
    setStage("pick");
    setSlot(null);
    setForm((x) => ({ ...x, note: "", consent: false, reasonId: "" }));
    setShowNote(false);
    setErrors({});
    setSubmitError(null);
  };

  const slotDay = slot
    ? new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(slot))
    : null;
  const summaryRows =
    type && slot && slotDay
      ? [
          { label: t.stepType, value: `${type.name}, ${type.durationMin} ${minutesLabel}` },
          { label: t.stepFormat, value: format === "office" ? `${t.office}, ${officeAddress}` : `${t.online}, ${t.onlineHint}` },
          { label: t.stepDate, value: `${capitalize(fmtDay(slotDay))}, ${fmtTime(slot)}` },
          { label: t.price, value: type.priceLabel },
        ]
      : [];

  useEffect(() => {
    if (stage !== "done") return;
    const id = window.setTimeout(() => setDrawn(true), 60);
    return () => window.clearTimeout(id);
  }, [stage]);

  if (!type) return <p className="text-ink-soft">{t.disabled}</p>;

  const toStep = (next: "type" | "time") => {
    setMStep(next);
    requestAnimationFrame(scrollToTop);
  };
  const formatLabel = format === "office" ? `${t.office}, ${t.officeHint}` : `${t.online}, ${t.onlineHint}`;
  const choiceClass = (checked: boolean) =>
    `relative flex cursor-pointer rounded-[2px_18px_2px_18px] ring-1 ring-inset transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-moss-500 ${
      checked ? "bg-forest-800 text-paper ring-forest-800" : "text-forest-900 ring-forest-900/15 hover:bg-sage-100/70 hover:ring-forest-900/30"
    }`;

  return (
    <div ref={rootRef} className="relative overflow-clip rounded-[4px_40px_4px_40px] bg-card text-ink shadow-[0_40px_80px_-40px_rgba(8,24,14,0.6)]">
      <p className="sr-only" aria-live="polite">
        {loading ? t.loading : notice ?? ""}
      </p>

      {stage === "pick" && (
        <div className="grid lg:grid-cols-[1fr_1.2fr_0.85fr]">
          {/* Type and format */}
          <div className={`p-5 sm:p-7 lg:border-r lg:border-forest-900/10 ${mStep === "type" ? "" : "max-lg:hidden"}`}>
            <fieldset>
              <legend className="text-[0.92rem] font-semibold text-muted">{t.stepType}</legend>
              <div className="mt-3 grid gap-2">
                {types.map((x) => {
                  const checked = x.id === typeId;
                  return (
                    <label key={x.id} className={`${choiceClass(checked)} items-center gap-3 px-4 py-3`}>
                      <input
                        type="radio"
                        name="bk-type"
                        value={x.id}
                        checked={checked}
                        onChange={() => {
                          setTypeId(x.id);
                          setSlot(null);
                        }}
                        className="sr-only"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[1rem] font-semibold leading-snug">{x.name}</span>
                        <span className={`block text-[0.88rem] ${checked ? "text-sage-200" : "text-muted"}`}>
                          {x.durationMin} {minutesLabel}
                        </span>
                      </span>
                      <span className="shrink-0 text-[1rem] font-semibold tabular-nums">{x.priceLabel}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {allowOffice && allowOnline && (
              <fieldset className="mt-6">
                <legend className="text-[0.92rem] font-semibold text-muted">{t.stepFormat}</legend>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(["office", "online"] as const).map((v) => {
                    const checked = format === v;
                    return (
                      <label key={v} className={`${choiceClass(checked)} flex-col px-4 py-2.5`}>
                        <input type="radio" name="bk-format" value={v} checked={checked} onChange={() => setFormat(v)} className="sr-only" />
                        <span className="block text-[1rem] font-semibold leading-snug">{v === "office" ? t.office : t.online}</span>
                        <span className={`block text-[0.85rem] ${checked ? "text-sage-200" : "text-muted"}`}>
                          {v === "office" ? t.officeHint : t.onlineHint}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="mt-6 lg:hidden">
              <button type="button" onClick={() => toStep("time")} className={leafClass("dark", "md", "w-full")}>
                <span>{t.continue}</span>
              </button>
            </div>
          </div>

          {/* Calendar */}
          <div className={`p-5 sm:p-7 lg:border-r lg:border-forest-900/10 ${mStep === "time" ? "" : "max-lg:hidden"}`}>
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-forest-900/10 pb-3 lg:hidden">
              <p className="min-w-0 text-[0.9rem] leading-snug text-ink-soft">
                <span className="block font-semibold text-forest-900">{type.name}</span>
                {formatLabel}
              </p>
              <button type="button" onClick={() => toStep("type")} className="shrink-0 text-[0.9rem] font-semibold text-forest-700 underline decoration-1 underline-offset-4">
                {t.change}
              </button>
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="font-display text-[1.4rem] leading-none text-forest-900" aria-live="polite">
                {monthLabel || " "}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  disabled={!canPrev}
                  aria-label={t.prevMonth}
                  className="grid h-9 w-9 place-items-center text-forest-900 transition-opacity disabled:opacity-20"
                >
                  <svg viewBox="0 0 20 12" className="h-3 w-5" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                    <path d="M19 6H2M6.5 1.5 2 6l4.5 4.5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  disabled={!canNext}
                  aria-label={t.nextMonth}
                  className="grid h-9 w-9 place-items-center text-forest-900 transition-opacity disabled:opacity-20"
                >
                  <svg viewBox="0 0 20 12" className="h-3 w-5" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                    <path d="M1 6h17M13.5 1.5 18 6l-4.5 4.5" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 text-center text-[0.85rem] font-semibold text-muted" aria-hidden="true">
              {t.weekdaysShort.map((w) => (
                <span key={w} className="pb-2">
                  {w}
                </span>
              ))}
            </div>
            <div className={`grid grid-cols-7 gap-y-1 transition-opacity duration-300 ${loading && !data ? "opacity-40" : ""}`} role="grid" aria-label={t.chooseDate}>
              {grid.map((ymd, i) => {
                if (!ymd) return <span key={`e${i}`} />;
                const available = Boolean(data?.days[ymd]?.length);
                const selected = ymd === day;
                const isToday = ymd === today;
                return (
                  <button
                    key={ymd}
                    type="button"
                    disabled={!available}
                    onClick={() => {
                      setDay(ymd);
                      setSlot(null);
                      setNotice(null);
                    }}
                    aria-pressed={selected}
                    aria-label={capitalize(fmtDay(ymd, { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}
                    className={`relative mx-auto grid h-10 w-full max-w-[2.75rem] place-items-center text-[0.98rem] transition-all duration-300 lg:h-auto lg:aspect-square ${
                      selected
                        ? "rounded-[2px_14px_2px_14px] bg-forest-800 font-semibold text-paper"
                        : available
                          ? "rounded-[2px_14px_2px_14px] font-semibold text-forest-900 hover:bg-sage-100"
                          : "cursor-default text-forest-900/25"
                    }`}
                  >
                    {Number(ymd.slice(8))}
                    {available && !selected && (
                      <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-moss-400" aria-hidden="true" />
                    )}
                    {isToday && !selected && <span className="absolute inset-0.5 rounded-[2px_12px_2px_12px] ring-1 ring-forest-900/15" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {data && !monthHasSlots && !loading && <p className="mt-4 text-[0.92rem] text-muted">{t.noSlotsMonth}</p>}
            {loadError && <p className="mt-4 text-[0.92rem] text-clay">{t.error}</p>}
          </div>

          {/* Times */}
          <div className={`flex flex-col px-5 pb-5 sm:px-7 sm:pb-7 lg:p-7 ${mStep === "time" ? "" : "max-lg:hidden"}`}>
            <p className="text-[0.92rem] font-semibold text-muted max-lg:hidden">{t.chooseTime}</p>
            <p className="min-h-[1.5rem] text-[1rem] font-semibold leading-tight text-forest-900 lg:mt-2 lg:font-display lg:text-[1.3rem] lg:font-normal">
              {day ? capitalize(fmtDay(day)) : " "}
            </p>
            <div className="mt-3 flex-1 lg:mt-5">
              {!data && (loading || !month) ? (
                <div className="grid grid-cols-4 gap-2 lg:grid-cols-2" aria-hidden="true">
                  {Array.from({ length: 4 }, (_, i) => (
                    <span key={i} className="h-10 animate-pulse rounded-[1px_12px_1px_12px] bg-paper-2" />
                  ))}
                </div>
              ) : slots.length ? (
                <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
                  {slots.map((iso) => {
                    const selected = iso === slot;
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => {
                          setSlot(iso);
                          setNotice(null);
                        }}
                        aria-pressed={selected}
                        className={`h-10 rounded-[1px_12px_1px_12px] text-[0.95rem] font-semibold tabular-nums transition-all duration-300 lg:h-11 ${
                          selected
                            ? "bg-forest-800 text-paper"
                            : "text-forest-900 ring-1 ring-inset ring-forest-900/20 hover:bg-sage-100 hover:ring-moss-400"
                        }`}
                      >
                        {fmtTime(iso)}
                      </button>
                    );
                  })}
                </div>
              ) : (
                data && <p className="text-[0.92rem] leading-relaxed text-muted">{day ? t.noSlots : t.noSlotsMonth}</p>
              )}
            </div>
            {notice && <p className="mt-4 text-[0.92rem] text-clay">{notice}</p>}
            <p className="mt-6 text-[0.88rem] text-muted max-lg:hidden">{t.timezoneNote}</p>
          </div>
        </div>
      )}

      {stage === "pick" && (
        <div
          className={`grid transition-[grid-template-rows] duration-500 ease-out ${slot ? "grid-rows-[1fr]" : "grid-rows-[0fr]"} ${mStep === "time" ? "" : "max-lg:hidden"}`}
          aria-hidden={!slot}
        >
          <div className="overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-t border-forest-900/10 bg-sage-100/70 px-5 py-3.5 sm:px-7">
              <p className="min-w-0 leading-tight">
                <span className="block text-[0.85rem] font-semibold text-muted">{t.selected}</span>
                {slot && day && (
                  <span className="font-display text-[1.15rem] text-forest-900 lg:text-[1.3rem]">
                    {capitalize(fmtDay(day, { weekday: "short", day: "numeric", month: "long" }))}, {fmtTime(slot)}
                  </span>
                )}
              </p>
              <button type="button" onClick={goDetails} className={leafClass("dark", "sm", "shrink-0")} tabIndex={slot ? 0 : -1}>
                <span>{t.continue}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === "details" && slot && (
        <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="bg-sage-100/50 p-7 max-lg:hidden lg:border-r lg:border-forest-900/10">
            <p className="text-[0.92rem] font-semibold text-muted">{t.summary}</p>
            <dl className="mt-5 space-y-4">
              {summaryRows.map((r) => (
                <div key={r.label}>
                  <dt className="text-[0.9rem] text-muted">{r.label}</dt>
                  <dd className="mt-0.5 font-display text-[1.25rem] leading-snug text-forest-900">{r.value}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={() => {
                setStage("pick");
                setSubmitError(null);
              }}
              className="vine-link mt-7 text-[0.95rem] text-forest-700"
            >
              {t.change}
            </button>
          </aside>

          <form onSubmit={onSubmit} noValidate className="px-4 py-4 sm:p-7 lg:p-9">
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-forest-900/10 pb-2.5 lg:hidden">
              <p className="min-w-0 text-[0.9rem] leading-snug text-ink-soft">
                <span className="block font-semibold text-forest-900">{type.name}</span>
                {day && capitalize(fmtDay(day, { weekday: "short", day: "numeric", month: "long" }))}, {fmtTime(slot)}
              </p>
              <button
                type="button"
                onClick={() => {
                  setStage("pick");
                  setSubmitError(null);
                }}
                className="shrink-0 text-[0.9rem] font-semibold text-forest-700 underline decoration-1 underline-offset-4"
              >
                {t.change}
              </button>
            </div>
            <p className="text-[0.92rem] font-semibold text-muted max-lg:hidden">{t.stepDetails}</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-7 lg:mt-5 lg:gap-y-6">
              <div className="field col-span-2">
                <label htmlFor="bk-name">{f.name}</label>
                <input
                  id="bk-name"
                  className="input"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "bk-name-err" : undefined}
                  maxLength={120}
                  required
                />
                {errors.name && <p id="bk-name-err" className="field-error">{errors.name}</p>}
              </div>
              <div className="field">
                <label htmlFor="bk-phone">{f.phone}</label>
                <input
                  id="bk-phone"
                  className="input"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "bk-phone-err" : undefined}
                  maxLength={30}
                  required
                />
                {errors.phone && <p id="bk-phone-err" className="field-error">{errors.phone}</p>}
              </div>
              <div className="field">
                <label htmlFor="bk-email">{f.email}</label>
                <input
                  id="bk-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "bk-email-err" : undefined}
                  maxLength={160}
                  required
                />
                {errors.email && <p id="bk-email-err" className="field-error">{errors.email}</p>}
              </div>
              <div className="field col-span-2">
                <label htmlFor="bk-reasonId">{t.reason}</label>
                <select
                  id="bk-reasonId"
                  className="input"
                  value={form.reasonId}
                  onChange={(e) => setForm({ ...form, reasonId: e.target.value })}
                  aria-invalid={Boolean(errors.reasonId)}
                  aria-describedby={errors.reasonId ? "bk-reason-err" : undefined}
                  required
                >
                  <option value="" disabled>
                    {t.reasonPlaceholder}
                  </option>
                  {reasons.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
                {errors.reasonId && <p id="bk-reason-err" className="field-error">{errors.reasonId}</p>}
              </div>
              <div className="field col-span-2">
                {showNote ? (
                  <>
                    <label htmlFor="bk-note">{t.note}</label>
                    <textarea
                      id="bk-note"
                      className="input"
                      rows={2}
                      placeholder={t.notePlaceholder}
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                      maxLength={1500}
                      autoFocus
                    />
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowNote(true)}
                    className="flex items-center gap-2.5 py-1 text-left text-[0.95rem] font-semibold text-forest-700 hover:text-moss-500"
                  >
                    <span className="relative h-3 w-3 shrink-0" aria-hidden="true">
                      <span className="absolute left-0 top-1/2 h-px w-3 bg-current" />
                      <span className="absolute left-1/2 top-0 h-3 w-px bg-current" />
                    </span>
                    {t.addNote}
                  </button>
                )}
              </div>
              {/* Honeypot for bots */}
              <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="bk-website">Website</label>
                <input id="bk-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              </div>
              <label className="check col-span-2">
                <input type="checkbox" checked={form.firstVisit} onChange={(e) => setForm({ ...form, firstVisit: e.target.checked })} />
                <span>{t.firstVisit}</span>
              </label>
              <div className="col-span-2">
                <label className="check">
                  <input
                    id="bk-consent"
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? "bk-consent-err" : undefined}
                    required
                  />
                  <span>
                    {t.consent}{" "}
                    <Link href={privacyHref} className="underline decoration-1 underline-offset-2 hover:text-forest-700" target="_blank">
                      {f.privacyLink}
                    </Link>
                    .
                  </span>
                </label>
                {errors.consent && <p id="bk-consent-err" className="field-error mt-2 pl-8">{errors.consent}</p>}
              </div>
            </div>
            {submitError && (
              <p className="mt-6 text-[0.92rem] text-clay" role="alert">
                {submitError}
              </p>
            )}
            <div className="mt-4 lg:mt-8">
              <button type="submit" className={leafClass("dark", "md", "max-sm:w-full")} disabled={submitting}>
                <span>{submitting ? t.confirming : t.confirm}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {stage === "done" && (
        <div className="relative grid place-items-center px-6 py-16 text-center sm:px-10 sm:py-20" role="status">
          <svg viewBox="0 0 120 120" className={`draw h-24 w-24 text-moss-500 ${drawn ? "is-visible" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" style={{ ["--len" as string]: 1 }}>
            <path d="M20 100C20 55 50 22 100 20c0 50-30 80-80 80Z" pathLength={1} />
            <path d="M24 96 76 44" pathLength={1} style={{ ["--d" as string]: "500ms" }} />
            <path d="M44 62 l12 12 l22 -26" pathLength={1} style={{ ["--d" as string]: "900ms" }} />
          </svg>
          <h3 className="display-md mt-6 text-forest-900">{t.successTitle}</h3>
          <p className="mx-auto mt-4 max-w-lg text-[1.02rem] leading-relaxed text-ink-soft">{t.successText.replace("{email}", bookedEmail)}</p>
          <dl className="mx-auto mt-8 grid max-w-xl gap-x-10 gap-y-4 text-left sm:grid-cols-2">
            {booked.map((r) => (
              <div key={r.label}>
                <dt className="text-[0.95rem] font-semibold text-muted">{r.label}</dt>
                <dd className="mt-1 font-display text-[1.2rem] leading-snug text-forest-900">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-10 max-w-lg text-[1.02rem] leading-relaxed text-ink-soft">{t.successViber}</p>
          <a href={props.viberHref} className={leafClass("dark", "sm", "mt-4")}>
            <span>{t.viberButton}</span>
          </a>
          <button type="button" onClick={reset} className="vine-link mt-8 text-[0.95rem] text-forest-700">
            {t.successAnother}
          </button>
        </div>
      )}
    </div>
  );
}
