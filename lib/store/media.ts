import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./json";
import { db, hasDatabase } from "./db";

/* Images uploaded from the admin panel: the database (media table) in production, ./data/uploads locally. */

export const MEDIA_NAME = /^img_[a-f0-9]{16}\.webp$/;

export async function saveMedia(name: string, bytes: Buffer): Promise<void> {
  if (hasDatabase()) {
    await db()`insert into public.media (id, content_type, bytes, size) values (${name}, 'image/webp', ${bytes}, ${bytes.length})`;
    return;
  }
  const dir = path.join(DATA_DIR, "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), bytes);
}

export async function readMedia(name: string): Promise<Buffer | undefined> {
  if (hasDatabase()) {
    const rows = await db()<{ bytes: Buffer }[]>`select bytes from public.media where id = ${name}`;
    return rows[0]?.bytes;
  }
  try {
    return await fs.readFile(path.join(DATA_DIR, "uploads", name));
  } catch {
    return undefined;
  }
}
