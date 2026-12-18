import "server-only";
import { computeAvailability, bookingWindow, type Availability, type Interval } from "./slots";
import { addDaysYmd, zonedToUtc } from "./time";
import { getBusyIntervals, isGoogleCalendarConfigured } from "./google";
import { readConfirmedBookingsBetween } from "@/lib/store/records";
import type { PriceItem, Settings } from "@/lib/types";

export function bookableTypes(settings: Settings): PriceItem[] {
  return settings.prices.filter((p) => p.bookable && p.durationMin > 0);
}

/**
 * Busy time. With Google Calendar connected, the calendar is the source of truth: it already contains every
 * website booking (as an event), so only bookings whose event could not be created are added on top.
 * Deleting a booking's event in the calendar therefore frees the slot straight away.
 * Without Google Calendar, all confirmed bookings count.
 */
async function busyBetween(settings: Settings, fromYmd: string, toYmd: string): Promise<Interval[]> {
  const tz = settings.booking.timezone;
  const timeMin = zonedToUtc(fromYmd, "00:00", tz);
  const timeMax = zonedToUtc(addDaysYmd(toYmd, 1), "00:00", tz);
  const google = isGoogleCalendarConfigured();
  const [calendarBusy, local] = await Promise.all([
    google
      ? getBusyIntervals(timeMin, timeMax, tz).catch((error) => {
          console.error("[booking] Google Calendar freeBusy failed", error);
          throw new Error("calendar-unavailable");
        })
      : Promise.resolve([] as Interval[]),
    readConfirmedBookingsBetween(timeMin, timeMax),
  ]);
  const mine = local
    .filter((b) => !google || !b.googleEventId)
    .map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
  return [...calendarBusy, ...mine];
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
