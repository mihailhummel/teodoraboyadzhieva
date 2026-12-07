"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { leafClass } from "@/components/ui/LeafButton";

type Errors = Partial<Record<"name" | "email" | "phone" | "message" | "consent", string>>;

export function ContactForm({ locale, f, privacyHref }: { locale: Locale; f: Dictionary["form"]; privacyHref: string }) {
  const [v, setV] = useState({ name: "", email: "", phone: "", message: "", consent: false, website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "limited">("idle");

  const validate = (): Errors => {
    const e: Errors = {};
    if (v.name.trim().length < 3) e.name = f.required;
    if (!v.email.trim()) e.email = f.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = f.invalidEmail;
    if (v.phone.trim() && (!/^[+\d\s()-]+$/.test(v.phone.trim()) || v.phone.replace(/\D/g, "").length < 8)) e.phone = f.invalidPhone;
    if (!v.message.trim()) e.message = f.required;
    else if (v.message.trim().length < 10) e.message = f.tooShort;
    if (!v.consent) e.consent = f.consentRequired;
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`cf-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), message: v.message.trim(), locale }),
      });
      if (res.ok) {
        setState("sent");
        setV({ name: "", email: "", phone: "", message: "", consent: false, website: "" });
        return;
      }
      setState(res.status === 429 ? "limited" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div className="py-10" role="status">
        <svg viewBox="0 0 120 120" className="h-16 w-16 text-moss-500" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M20 100C20 55 50 22 100 20c0 50-30 80-80 80Z" />
          <path d="M44 62 l12 12 l22 -26" />
        </svg>
        <p className="mt-6 max-w-md font-display text-[1.7rem] leading-snug text-forest-900">{f.sent}</p>
      </div>
    );
  }

  const field = (key: "name" | "email" | "phone", label: string, type: string, autoComplete: string) => (
    <div className="field">
      <label htmlFor={`cf-${key}`}>{label}</label>
      <input
        id={`cf-${key}`}
        type={type}
        className="input"
        autoComplete={autoComplete}
        value={v[key]}
        onChange={(e) => setV({ ...v, [key]: e.target.value })}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `cf-${key}-err` : undefined}
        maxLength={key === "phone" ? 30 : 160}
        required={key !== "phone"}
      />
      {errors[key] && (
        <p id={`cf-${key}-err`} className="field-error">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-7 sm:grid-cols-2">
      <div className="sm:col-span-2">{field("name", f.name, "text", "name")}</div>
      {field("email", f.email, "email", "email")}
      {field("phone", f.phoneOptional, "tel", "tel")}
      <div className="field sm:col-span-2">
        <label htmlFor="cf-message">{f.message}</label>
        <textarea
          id="cf-message"
          className="input"
          rows={5}
          placeholder={f.messagePlaceholder}
          value={v.message}
          onChange={(e) => setV({ ...v, message: e.target.value })}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
          maxLength={4000}
          required
        />
        {errors.message && (
          <p id="cf-message-err" className="field-error">
            {errors.message}
          </p>
        )}
      </div>
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <label className="check">
          <input
            id="cf-consent"
            type="checkbox"
            checked={v.consent}
            onChange={(e) => setV({ ...v, consent: e.target.checked })}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "cf-consent-err" : undefined}
          />
          <span>
            {f.consentContact}{" "}
            <Link href={privacyHref} className="underline decoration-1 underline-offset-2 hover:text-forest-700">
              {f.privacyLink}
            </Link>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="cf-consent-err" className="field-error mt-2 pl-8">
            {errors.consent}
          </p>
        )}
      </div>
      {(state === "error" || state === "limited") && (
        <p className="text-[0.92rem] text-clay sm:col-span-2" role="alert">
          {state === "limited" ? f.rateLimited : f.error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" className={leafClass("dark")} disabled={state === "sending"}>
          <span>{state === "sending" ? f.sending : f.send}</span>
          <span className="stem" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
