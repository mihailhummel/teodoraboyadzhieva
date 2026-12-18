import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readJson, writeJson } from "./json";
import { db, hasDatabase } from "./db";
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

async function readSaved(): Promise<Partial<Settings> | null> {
  if (!hasDatabase()) return readJson<Partial<Settings> | null>("settings", null);
  const rows = await db()<{ value: Partial<Settings> }[]>`select value from public.site_meta where key = 'settings'`;
  return rows[0]?.value ?? null;
}

/** Uncached read, for the admin panel and API routes. */
export async function readSettings(): Promise<Settings> {
  return merge(await readSaved());
}

/** Cached read for public pages. Invalidated with updateTag(SETTINGS_TAG). */
export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("max");
  return readSettings();
}

export async function saveSettings(settings: Settings): Promise<void> {
  if (!hasDatabase()) return writeJson("settings", settings);
  const sql = db();
  await sql`
    insert into public.site_meta (key, value, updated_at)
    values ('settings', ${sql.json(settings as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()
  `;
}
