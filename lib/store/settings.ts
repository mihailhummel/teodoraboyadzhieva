import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readJson, writeJson } from "./json";
import { defaultSettings } from "./defaults";
import type { Settings } from "@/lib/types";

export const SETTINGS_TAG = "settings";

function merge(saved: Partial<Settings> | null): Settings {
  if (!saved) return structuredClone(defaultSettings);
  return {
    ...defaultSettings,
    ...saved,
    contact: { ...defaultSettings.contact, ...saved.contact },
    social: { ...defaultSettings.social, ...saved.social },
    booking: {
      ...defaultSettings.booking,
      ...saved.booking,
      weekly: { ...defaultSettings.booking.weekly, ...saved.booking?.weekly },
    },
    seo: { ...defaultSettings.seo, ...saved.seo },
    prices: saved.prices ?? defaultSettings.prices,
    reasons: saved.reasons ?? defaultSettings.reasons,
  };
}

/** Uncached read, for the admin panel and API routes. */
export async function readSettings(): Promise<Settings> {
  return merge(await readJson<Partial<Settings> | null>("settings", null));
}

/** Cached read for public pages. Invalidated with updateTag(SETTINGS_TAG). */
export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("max");
  return readSettings();
}

export async function saveSettings(settings: Settings): Promise<void> {
  await writeJson("settings", settings);
}
