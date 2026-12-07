import type { Settings } from "@/lib/types";
import { addDaysYmd, weekdayOfYmd, zonedParts, zonedToUtc } from "./time";

export type Interval = { start: number; end: number };

export type Availability = Record<string, string[]>;

/** The range of days a visitor may book, as YYYY-MM-DD in the practice time zone. */
export function bookingWindow(settings: Settings, now = new Date()) {
  const tz = settings.booking.timezone;
  const today = zonedParts(now, tz).ymd;
  return { first: today, last: addDaysYmd(today, settings.booking.horizonDays) };
}

/**
 * Generates free start times (ISO strings) for each day between `fromYmd` and `toYmd` inclusive.
 * Busy intervals come from Google Calendar and from local bookings.
 */
export function computeAvailability(opts: {
  settings: Settings;
  durationMin: number;
  fromYmd: string;
  toYmd: string;
  busy: Interval[];
  now?: Date;
}): Availability {
  const { settings, durationMin, busy } = opts;
  const now = opts.now ?? new Date();
  const b = settings.booking;
  const tz = b.timezone;
  const window = bookingWindow(settings, now);
  const from = opts.fromYmd < window.first ? window.first : opts.fromYmd;
  const to = opts.toYmd > window.last ? window.last : opts.toYmd;
  const earliest = now.getTime() + b.minNoticeHours * 3600_000;
  const duration = durationMin * 60_000;
  const step = Math.max(15, b.slotStepMin) * 60_000;
  const buffer = Math.max(0, b.bufferMin) * 60_000;
  const blocked = new Set(b.blockedDates);
  const result: Availability = {};

  for (let ymd = from; ymd <= to; ymd = addDaysYmd(ymd, 1)) {
    if (blocked.has(ymd)) continue;
    const windows = b.weekly[weekdayOfYmd(ymd)] ?? [];
    const slots: string[] = [];
    for (const w of windows) {
      const wStart = zonedToUtc(ymd, w.start, tz).getTime();
      const wEnd = zonedToUtc(ymd, w.end, tz).getTime();
      for (let t = wStart; t + duration <= wEnd; t += step) {
        if (t < earliest) continue;
        const end = t + duration;
        const clash = busy.some((x) => t < x.end + buffer && end > x.start - buffer);
        if (!clash) slots.push(new Date(t).toISOString());
      }
    }
    if (slots.length) result[ymd] = slots.sort();
  }
  return result;
}

export function isSlotAvailable(availability: Availability, startIso: string): boolean {
  return Object.values(availability).some((list) => list.includes(startIso));
}
