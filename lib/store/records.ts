import "server-only";
import { readJson, updateJson } from "./json";
import { db, EXCLUSION_VIOLATION, hasDatabase, iso, pgErrorCode } from "./db";
import type { Booking, ContactMessage, EmailStatus } from "@/lib/types";

/* Bookings and messages are private data: never cached, only read by API routes and the admin panel. */

/** Thrown by addBooking when the time overlaps another confirmed booking. */
export class SlotTakenError extends Error {
  constructor() {
    super("slot-taken");
  }
}

/* ---------------- Booking lock ----------------
   Serialises "check the slot, save the booking, create the calendar event" inside one server instance.
   Across instances the database is the guarantee: the bookings table refuses overlapping confirmed
   bookings, so if two people submit the same time at once, the second insert fails with SlotTakenError. */

let localChain: Promise<unknown> = Promise.resolve();

export async function withBookingLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = localChain.then(fn, fn);
  localChain = run.catch(() => undefined);
  return run;
}

/* ---------------- Bookings ---------------- */

type BookingRow = {
  id: string;
  created_at: Date;
  start_at: Date;
  end_at: Date;
  type_id: string;
  type_label: string;
  format: Booking["format"];
  reason_id: string;
  reason_label: string;
  name: string;
  phone: string;
  email: string;
  note: string;
  first_visit: boolean;
  locale: Booking["locale"];
  status: Booking["status"];
  cancelled_by: Booking["cancelledBy"] | null;
  cancelled_at: Date | null;
  google_event_id: string | null;
  client_email_status: EmailStatus | null;
  doctor_email_status: EmailStatus | null;
};

function bookingFromRow(r: BookingRow): Booking {
  return {
    id: r.id,
    createdAt: iso(r.created_at),
    start: iso(r.start_at),
    end: iso(r.end_at),
    typeId: r.type_id,
    typeLabel: r.type_label,
    format: r.format,
    reasonId: r.reason_id,
    reasonLabel: r.reason_label,
    name: r.name,
    phone: r.phone,
    email: r.email,
    note: r.note,
    firstVisit: r.first_visit,
    locale: r.locale,
    status: r.status,
    cancelledBy: r.cancelled_by ?? undefined,
    cancelledAt: r.cancelled_at ? iso(r.cancelled_at) : undefined,
    googleEventId: r.google_event_id ?? undefined,
    clientEmailStatus: r.client_email_status ?? undefined,
    doctorEmailStatus: r.doctor_email_status ?? undefined,
  };
}

const bookingColumns: Record<keyof Booking, string> = {
  id: "id",
  createdAt: "created_at",
  start: "start_at",
  end: "end_at",
  typeId: "type_id",
  typeLabel: "type_label",
  format: "format",
  reasonId: "reason_id",
  reasonLabel: "reason_label",
  name: "name",
  phone: "phone",
  email: "email",
  note: "note",
  firstVisit: "first_visit",
  locale: "locale",
  status: "status",
  cancelledBy: "cancelled_by",
  cancelledAt: "cancelled_at",
  googleEventId: "google_event_id",
  clientEmailStatus: "client_email_status",
  doctorEmailStatus: "doctor_email_status",
};

function toColumns<T extends object>(patch: Partial<T>, map: Record<keyof T, string>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    const column = map[key as keyof T];
    if (column && value !== undefined) out[column] = value;
  }
  return out;
}

export async function readBookings(): Promise<Booking[]> {
  if (hasDatabase()) {
    const rows = await db()<BookingRow[]>`select * from public.bookings order by start_at`;
    return rows.map(bookingFromRow);
  }
  const list = await readJson<Booking[]>("bookings", []);
  return list.sort((a, b) => a.start.localeCompare(b.start));
}

/** Confirmed bookings that overlap [from, to). */
export async function readConfirmedBookingsBetween(from: Date, to: Date): Promise<Booking[]> {
  if (hasDatabase()) {
    const rows = await db()<BookingRow[]>`
      select * from public.bookings
      where status = 'confirmed' and start_at < ${to.toISOString()} and end_at > ${from.toISOString()}
      order by start_at
    `;
    return rows.map(bookingFromRow);
  }
  return (await readBookings()).filter(
    (b) => b.status === "confirmed" && Date.parse(b.start) < to.getTime() && Date.parse(b.end) > from.getTime(),
  );
}

export async function getBooking(id: string): Promise<Booking | undefined> {
  if (hasDatabase()) {
    const rows = await db()<BookingRow[]>`select * from public.bookings where id = ${id}`;
    return rows[0] ? bookingFromRow(rows[0]) : undefined;
  }
  return (await readBookings()).find((b) => b.id === id);
}

/** Saves a new booking. Throws SlotTakenError when it overlaps a confirmed booking. */
export async function addBooking(booking: Booking): Promise<void> {
  if (hasDatabase()) {
    const row = toColumns(booking, bookingColumns);
    try {
      await db()`insert into public.bookings ${db()(row)}`;
    } catch (error) {
      if (pgErrorCode(error) === EXCLUSION_VIOLATION) throw new SlotTakenError();
      throw error;
    }
    return;
  }
  await updateJson<Booking[]>("bookings", [], (list) => {
    const overlaps = list.some(
      (b) => b.status === "confirmed" && Date.parse(b.start) < Date.parse(booking.end) && Date.parse(b.end) > Date.parse(booking.start),
    );
    if (overlaps && booking.status === "confirmed") throw new SlotTakenError();
    return [...list, booking];
  });
}

export async function updateBooking(id: string, patch: Partial<Booking>): Promise<Booking | undefined> {
  if (hasDatabase()) {
    const row = toColumns(patch, bookingColumns);
    if (!Object.keys(row).length) return getBooking(id);
    const sql = db();
    const rows = await sql<BookingRow[]>`update public.bookings set ${sql(row)} where id = ${id} returning *`;
    return rows[0] ? bookingFromRow(rows[0]) : undefined;
  }
  let updated: Booking | undefined;
  await updateJson<Booking[]>("bookings", [], (list) =>
    list.map((b) => {
      if (b.id !== id) return b;
      updated = { ...b, ...patch };
      return updated;
    }),
  );
  return updated;
}

export async function deleteBooking(id: string): Promise<void> {
  if (hasDatabase()) {
    await db()`delete from public.bookings where id = ${id}`;
    return;
  }
  await updateJson<Booking[]>("bookings", [], (list) => list.filter((b) => b.id !== id));
}

/* ---------------- Messages ---------------- */

type MessageRow = {
  id: string;
  created_at: Date;
  name: string;
  email: string;
  phone: string;
  message: string;
  locale: ContactMessage["locale"];
  read: boolean;
  client_email_status: EmailStatus | null;
  doctor_email_status: EmailStatus | null;
};

const messageColumns: Record<keyof ContactMessage, string> = {
  id: "id",
  createdAt: "created_at",
  name: "name",
  email: "email",
  phone: "phone",
  message: "message",
  locale: "locale",
  read: "read",
  clientEmailStatus: "client_email_status",
  doctorEmailStatus: "doctor_email_status",
};

function messageFromRow(r: MessageRow): ContactMessage {
  return {
    id: r.id,
    createdAt: iso(r.created_at),
    name: r.name,
    email: r.email,
    phone: r.phone,
    message: r.message,
    locale: r.locale,
    read: r.read,
    clientEmailStatus: r.client_email_status ?? undefined,
    doctorEmailStatus: r.doctor_email_status ?? undefined,
  };
}

export async function readMessages(): Promise<ContactMessage[]> {
  if (hasDatabase()) {
    const rows = await db()<MessageRow[]>`select * from public.messages order by created_at desc limit 2000`;
    return rows.map(messageFromRow);
  }
  const list = await readJson<ContactMessage[]>("messages", []);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addMessage(message: ContactMessage): Promise<void> {
  if (hasDatabase()) {
    await db()`insert into public.messages ${db()(toColumns(message, messageColumns))}`;
    return;
  }
  await updateJson<ContactMessage[]>("messages", [], (list) => [message, ...list].slice(0, 2000));
}

export async function updateMessage(id: string, patch: Partial<ContactMessage>): Promise<void> {
  if (hasDatabase()) {
    const row = toColumns(patch, messageColumns);
    if (!Object.keys(row).length) return;
    const sql = db();
    await sql`update public.messages set ${sql(row)} where id = ${id}`;
    return;
  }
  await updateJson<ContactMessage[]>("messages", [], (list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
}

export async function deleteMessage(id: string): Promise<void> {
  if (hasDatabase()) {
    await db()`delete from public.messages where id = ${id}`;
    return;
  }
  await updateJson<ContactMessage[]>("messages", [], (list) => list.filter((m) => m.id !== id));
}
