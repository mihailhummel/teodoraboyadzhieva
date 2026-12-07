import "server-only";
import { readJson, updateJson } from "./json";
import type { Booking, ContactMessage } from "@/lib/types";

/* Bookings and messages are private data: never cached, only read by API routes and the admin panel. */

export async function readBookings(): Promise<Booking[]> {
  const list = await readJson<Booking[]>("bookings", []);
  return list.sort((a, b) => a.start.localeCompare(b.start));
}

export async function addBooking(booking: Booking): Promise<void> {
  await updateJson<Booking[]>("bookings", [], (list) => [...list, booking]);
}

export async function updateBooking(id: string, patch: Partial<Booking>): Promise<Booking | undefined> {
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
  await updateJson<Booking[]>("bookings", [], (list) => list.filter((b) => b.id !== id));
}

export async function readMessages(): Promise<ContactMessage[]> {
  const list = await readJson<ContactMessage[]>("messages", []);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addMessage(message: ContactMessage): Promise<void> {
  await updateJson<ContactMessage[]>("messages", [], (list) => [message, ...list].slice(0, 2000));
}

export async function updateMessage(id: string, patch: Partial<ContactMessage>): Promise<void> {
  await updateJson<ContactMessage[]>("messages", [], (list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
}

export async function deleteMessage(id: string): Promise<void> {
  await updateJson<ContactMessage[]>("messages", [], (list) => list.filter((m) => m.id !== id));
}
