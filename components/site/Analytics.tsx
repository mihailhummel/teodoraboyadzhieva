"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";

const STORAGE_KEY = "analytics-consent";
const OPEN_EVENT = "open-cookie-settings";

type Choice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // Google's consent commands must be pushed as an arguments object, not an array.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

let loaded = false;

/** Loads Google Tag Manager. Called only after the visitor allowed analytics. */
function loadTagManager(id: string) {
  if (loaded) return;
  loaded = true;
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/** Removes Google Analytics cookies (_ga, _ga_XXXX, _gid) on this domain and its parent. */
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (!/^(_ga|_gid|_gat)/.test(name)) continue;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

/**
 * Google Analytics through Tag Manager, only with the visitor's consent.
 * Nothing from Google is loaded until "Allow" is chosen; the choice is kept in localStorage.
 */
export function Analytics({ gtmId, locale }: { gtmId: string; locale: Locale }) {
  const t = getDictionary(locale).consent;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    if (saved === "granted") loadTagManager(gtmId);
    // Reading localStorage is only possible after mount, so the banner appears in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else if (saved !== "denied") setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, [gtmId]);

  function choose(choice: Choice) {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {}
    setOpen(false);
    if (choice === "granted") {
      loadTagManager(gtmId);
    } else if (loaded) {
      // Withdrawn after Tag Manager was running: stop storage, remove cookies, start clean.
      gtag("consent", "update", { analytics_storage: "denied" });
      clearAnalyticsCookies();
      location.reload();
    } else {
      clearAnalyticsCookies();
    }
  }

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-text"
      className="fixed inset-x-3 bottom-3 z-50 border border-forest-900/10 bg-paper p-5 text-forest-900 shadow-[0_18px_50px_-20px_rgba(20,45,28,0.45)] sm:inset-x-auto sm:left-5 sm:bottom-5 sm:max-w-md sm:p-6"
      style={{ borderRadius: "4px 28px 4px 28px" }}
    >
      <p id="consent-text" className="text-[0.98rem] leading-relaxed">
        {t.text}{" "}
        <Link href={t.moreHref} className="underline decoration-forest-900/40 underline-offset-4 hover:decoration-forest-900">
          {t.more}
        </Link>
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="leaf-btn leaf-btn--sm" onClick={() => choose("granted")}>
          <span>{t.accept}</span>
        </button>
        <button type="button" className="leaf-btn leaf-btn--ghost leaf-btn--sm" onClick={() => choose("denied")}>
          <span>{t.decline}</span>
        </button>
      </div>
    </div>
  );
}

/** Footer link that reopens the consent prompt, so a visitor can change their mind at any time. */
export function CookieSettingsButton({ label, className = "" }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      {label}
    </button>
  );
}
