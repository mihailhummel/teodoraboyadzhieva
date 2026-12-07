import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Minimal JSON file storage.
 * This is the temporary persistence layer until the Supabase integration.
 * Every collection goes through the functions in lib/store/*, so swapping the
 * backend later only touches this folder.
 */
export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");

const locks = new Map<string, Promise<unknown>>();

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, `${name}.json`), "utf8");
    return JSON.parse(raw) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw error;
  }
}

export async function writeJson<T>(name: string, data: T): Promise<void> {
  const file = path.join(DATA_DIR, `${name}.json`);
  const previous = locks.get(file) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
      await fs.rename(tmp, file);
    });
  locks.set(file, next);
  try {
    await next;
  } finally {
    if (locks.get(file) === next) locks.delete(file);
  }
}

/** Read-modify-write under the same per-file lock. */
export async function updateJson<T>(name: string, fallback: T, mutate: (current: T) => T | Promise<T>): Promise<T> {
  const file = path.join(DATA_DIR, `${name}.json`);
  const previous = locks.get(file) ?? Promise.resolve();
  let result!: T;
  const next = previous
    .catch(() => undefined)
    .then(async () => {
      const current = await readJson<T>(name, fallback);
      result = await mutate(current);
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(result, null, 2), "utf8");
      await fs.rename(tmp, file);
    });
  locks.set(file, next);
  try {
    await next;
  } finally {
    if (locks.get(file) === next) locks.delete(file);
  }
  return result;
}

export function storageErrorMessage(error: unknown): string {
  const code = (error as NodeJS.ErrnoException)?.code;
  if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
    return "Сървърът не позволява запис на файлове (read-only). Нужна е база данни (Supabase) за тази среда.";
  }
  return "Възникна грешка при записа. Опитайте отново.";
}

export function newId(prefix = ""): string {
  const rnd = crypto.getRandomValues(new Uint8Array(8));
  return prefix + Array.from(rnd, (b) => b.toString(16).padStart(2, "0")).join("");
}
