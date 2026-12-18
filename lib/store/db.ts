import "server-only";
import postgres from "postgres";

/**
 * Postgres connection (Supabase in production).
 *
 * With DATABASE_URL set, every collection in lib/store/* reads and writes the database.
 * Without it (local development), they fall back to JSON files in ./data.
 *
 * On Vercel use Supabase's *transaction pooler* connection string (port 6543): serverless functions open
 * and close connections constantly and the pooler absorbs that. Prepared statements are turned off because
 * the transaction pooler does not support them.
 */

type Sql = postgres.Sql;

const globalForDb = globalThis as unknown as { __teodoraSql?: Sql };

function connect(url: string): Sql {
  const host = (() => {
    try {
      return new URL(url).hostname;
    } catch {
      return "";
    }
  })();
  const local = host === "localhost" || host === "127.0.0.1" || host === "::1";
  return postgres(url, {
    prepare: false,
    max: 4,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: local ? false : "require",
    onnotice: () => {},
  });
}

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/** The shared client. Only call when hasDatabase() is true. */
export function db(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (!globalForDb.__teodoraSql) globalForDb.__teodoraSql = connect(url);
  return globalForDb.__teodoraSql;
}

/** Postgres error code for an exclusion constraint violation (overlapping bookings). */
export const EXCLUSION_VIOLATION = "23P01";

export function pgErrorCode(error: unknown): string | undefined {
  return (error as { code?: string } | null)?.code;
}

/** Turns a timestamptz value from the driver into an ISO string. */
export function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(String(value)).toISOString();
}

/** Quick health check for the admin dashboard. */
export async function databaseStatus(): Promise<"ok" | "missing" | "error"> {
  if (!hasDatabase()) return "missing";
  try {
    await db()`select 1 from public.site_meta limit 1`;
    return "ok";
  } catch (error) {
    console.error("[db] health check failed", error);
    return "error";
  }
}
