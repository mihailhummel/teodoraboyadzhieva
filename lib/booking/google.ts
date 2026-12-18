import "server-only";
import { createSign } from "node:crypto";
import type { Interval } from "./slots";

/**
 * Google Calendar access through a service account (no extra dependencies).
 * Setup: create a service account, share the psychologist's calendar with its email
 * ("Make changes to events"), then set the three GOOGLE_* environment variables.
 */

const SCOPE = "https://www.googleapis.com/auth/calendar";
const API = "https://www.googleapis.com/calendar/v3";

function config() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const calendarId = process.env.GOOGLE_CALENDAR_ID;
  if (!email || !key || !calendarId) return null;
  return { email, key, calendarId };
}

export function isGoogleCalendarConfigured(): boolean {
  return config() !== null;
}

let cachedToken: { token: string; expires: number } | null = null;

function base64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function accessToken(): Promise<string> {
  const cfg = config();
  if (!cfg) throw new Error("Google Calendar is not configured");
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.token;

  const iat = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({ iss: cfg.email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const signature = base64url(signer.sign(cfg.key));

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${signature}`,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google token error ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { token: json.access_token, expires: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

export class GoogleApiError extends Error {
  constructor(
    public status: number,
    body: string,
  ) {
    super(`Google Calendar ${status}: ${body}`);
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await accessToken();
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new GoogleApiError(res.status, await res.text());
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getBusyIntervals(timeMin: Date, timeMax: Date, timeZone: string): Promise<Interval[]> {
  const cfg = config();
  if (!cfg) return [];
  const data = await api<{ calendars: Record<string, { busy?: Array<{ start: string; end: string }>; errors?: unknown[] }> }>(
    "/freeBusy",
    {
      method: "POST",
      body: JSON.stringify({
        timeMin: timeMin.toISOString(),
        timeMax: timeMax.toISOString(),
        timeZone,
        items: [{ id: cfg.calendarId }],
      }),
    },
  );
  const cal = data.calendars[cfg.calendarId];
  if (cal?.errors?.length) throw new Error(`Google Calendar freeBusy error: ${JSON.stringify(cal.errors)}`);
  return (cal?.busy ?? []).map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
}

export async function createCalendarEvent(event: {
  summary: string;
  description: string;
  location: string;
  start: Date;
  end: Date;
  timeZone: string;
  bookingId: string;
}): Promise<string | undefined> {
  const cfg = config();
  if (!cfg) return undefined;
  const created = await api<{ id: string }>(`/calendars/${encodeURIComponent(cfg.calendarId)}/events`, {
    method: "POST",
    body: JSON.stringify({
      summary: event.summary,
      description: event.description,
      location: event.location,
      start: { dateTime: event.start.toISOString(), timeZone: event.timeZone },
      end: { dateTime: event.end.toISOString(), timeZone: event.timeZone },
      colorId: "2",
      transparency: "opaque",
      reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 30 }] },
      extendedProperties: { private: { bookingId: event.bookingId, source: "website" } },
    }),
  });
  return created.id;
}

/** Deletes an event. An event that is already gone counts as deleted. */
export async function deleteCalendarEvent(eventId: string): Promise<void> {
  const cfg = config();
  if (!cfg) return;
  try {
    await api<void>(`/calendars/${encodeURIComponent(cfg.calendarId)}/events/${encodeURIComponent(eventId)}`, {
      method: "DELETE",
    });
  } catch (error) {
    if (error instanceof GoogleApiError && (error.status === 404 || error.status === 410)) return;
    throw error;
  }
}

export type CalendarEventState = { exists: false } | { exists: true; start: string; end: string };

/**
 * Current state of one event: gone (deleted, or cancelled in the calendar) or its current start and end.
 * Used to keep website bookings in step with what the psychologist does in Google Calendar.
 */
export async function getCalendarEventState(eventId: string): Promise<CalendarEventState> {
  const cfg = config();
  if (!cfg) throw new Error("Google Calendar is not configured");
  try {
    const ev = await api<{ status?: string; start?: { dateTime?: string; date?: string }; end?: { dateTime?: string; date?: string } }>(
      `/calendars/${encodeURIComponent(cfg.calendarId)}/events/${encodeURIComponent(eventId)}`,
    );
    if (ev.status === "cancelled") return { exists: false };
    const start = ev.start?.dateTime ?? ev.start?.date;
    const end = ev.end?.dateTime ?? ev.end?.date;
    if (!start || !end) return { exists: false };
    return { exists: true, start: new Date(start).toISOString(), end: new Date(end).toISOString() };
  } catch (error) {
    if (error instanceof GoogleApiError && (error.status === 404 || error.status === 410)) return { exists: false };
    throw error;
  }
}
