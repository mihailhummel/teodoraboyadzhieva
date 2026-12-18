import "server-only";
import { getCalendarEventState, isGoogleCalendarConfigured } from "./google";
import { readBookings, readConfirmedBookingsBetween, updateBooking } from "@/lib/store/records";
import type { Booking } from "@/lib/types";

/**
 * Keeps website bookings in step with Google Calendar, which is the psychologist's source of truth:
 * - event deleted in the calendar  -> booking marked cancelled ("cancelled in the calendar"), slot freed
 * - event moved to another time    -> booking moved to the new time
 * Runs when the admin panel opens and before every new booking (for that day).
 * Errors from Google are logged and skipped, so the admin panel always loads.
 */

async function inBatches<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  for (let i = 0; i < items.length; i += size) {
    await Promise.all(items.slice(i, i + size).map(fn));
  }
}

async function reconcile(bookings: Booking[]): Promise<number> {
  if (!isGoogleCalendarConfigured()) return 0;
  const linked = bookings.filter((b) => b.status === "confirmed" && b.googleEventId);
  let changed = 0;
  await inBatches(linked, 6, async (b) => {
    try {
      const state = await getCalendarEventState(b.googleEventId!);
      if (!state.exists) {
        await updateBooking(b.id, { status: "cancelled", cancelledBy: "calendar", cancelledAt: new Date().toISOString() });
        changed++;
      } else if (state.start !== b.start || state.end !== b.end) {
        await updateBooking(b.id, { start: state.start, end: state.end });
        changed++;
      }
    } catch (error) {
      // A moved event may now overlap another booking (constraint), or Google may be briefly unavailable.
      console.error(`[sync] could not reconcile booking ${b.id}`, error);
    }
  });
  return changed;
}

/** All upcoming confirmed bookings (and those that ended in the last day). For the admin panel. */
export async function syncUpcomingBookings(): Promise<number> {
  const since = Date.now() - 24 * 3600_000;
  const upcoming = (await readBookings()).filter((b) => Date.parse(b.end) > since);
  return reconcile(upcoming);
}

/** Confirmed bookings overlapping [from, to). Used right before a new booking is saved. */
export async function syncBookingsBetween(from: Date, to: Date): Promise<number> {
  return reconcile(await readConfirmedBookingsBetween(from, to));
}
