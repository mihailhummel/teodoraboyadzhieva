import "server-only";
import { computeAvailability, bookingWindow, type Availability, type Interval } from "./slots";
import { addDaysYmd, zonedToUtc } from "./time";
import { getBusyIntervals, isGoogleCalendarConfigured } from "./google";
import { readBookings } from "@/lib/store/records";
import type { PriceItem, Settings } from "@/lib/types";

export function bookableTypes(settings: Settings): PriceItem[] {
  return settings.prices.filter((p) => p.bookable && p.durationMin > 0);
}

/** Busy time from Google Calendar plus confirmed bookings stored locally. */
async function busyBetween(settings: Settings, fromYmd: string, toYmd: string): Promise<Interval[]> {
  const tz = settings.booking.timezone;
  const timeMin = zonedToUtc(fromYmd, "00:00", tz);
  const timeMax = zonedToUtc(addDaysYmd(toYmd, 1), "00:00", tz);
  const [google, local] = await Promise.all([
    isGoogleCalendarConfigured()
      ? getBusyIntervals(timeMin, timeMax, tz).catch((error) => {
          console.error("[booking] Google Calendar freeBusy failed", error);
          throw new Error("calendar-unavailable");
        })
      : Promise.resolve([] as Interval[]),
    readBookings(),
  ]);
  const mine = local
    .filter((b) => b.status === "confirmed")
    .map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }))
    .filter((b) => b.end > timeMin.getTime() && b.start < timeMax.getTime());
  return [...google, ...mine];
}

export async function monthAvailability(settings: Settings, type: PriceItem, month: string) {
  const window = bookingWindow(settings);
  const from = `${month}-01`;
  const [y, m] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const to = `${month}-${String(lastDay).padStart(2, "0")}`;
  const clampedFrom = from < window.first ? window.first : from;
  const clampedTo = to > window.last ? window.last : to;
  let days: Availability = {};
  if (clampedFrom <= clampedTo) {
    const busy = await busyBetween(settings, clampedFrom, clampedTo);
    days = computeAvailability({ settings, durationMin: type.durationMin, fromYmd: clampedFrom, toYmd: clampedTo, busy });
  }
  return { first: window.first, last: window.last, days };
}

export async function isStillAvailable(settings: Settings, type: PriceItem, startIso: string, ymd: string): Promise<boolean> {
  const busy = await busyBetween(settings, ymd, ymd);
  const days = computeAvailability({ settings, durationMin: type.durationMin, fromYmd: ymd, toYmd: ymd, busy });
  return (days[ymd] ?? []).includes(startIso);
}

/* Serialises booking creation inside this server instance so two people cannot take the same slot at once. */
let chain: Promise<unknown> = Promise.resolve();
export function withBookingLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}
