import "server-only";
import postgres from "postgres";

// The one connection to the Postgres database (Neon on Vercel). The address
// comes from DATABASE_URL; the tables are in db/schema.sql.
//
// The client is kept on globalThis so that hot reloading in development does
// not open a new set of connections on every edit. The name carries a version:
// change it when the settings below change, so a running dev server picks
// them up instead of keeping the old client.
const CLIENT = "__crpsSqlV3";

export function db() {
  if (!globalThis[CLIENT]) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. See README.md, 'Database and logins'.");
    globalThis[CLIENT] = postgres(url, {
      // One connection, kept open. Queries sent at the same time (a page's
      // Promise.all) travel down it together and come back in one round trip.
      // With several, each extra query opened a new connection instead, which
      // costs far more than waiting in line (measured: 3 queries after a short
      // pause took about 0.9 s with five connections, 0.3 s with one).
      max: 1,
      // Opening a connection is the slow part (about 2 seconds from India to
      // the database in us-east-1: TLS plus the password exchange, and waking
      // the database if it was asleep). A query on an open one is a single
      // round trip. So keep connections open between clicks: 4 minutes, just
      // under the 5 minutes after which Neon puts an idle database to sleep.
      // (It was 20 seconds, so a short pause cost the full 2 seconds again.)
      idle_timeout: 240,
      // Replace connections now and then, so one never lives on stale.
      max_lifetime: 30 * 60,
      connect_timeout: 15,
      // Prepared statements: a query with values in it is sent once to be
      // prepared and then reused on this connection. Without them, every such
      // query first asked the database for its value types, a second round
      // trip, so the "Update timings" page took about 1.1 s of database time
      // instead of 0.3 s. Neon's pooler (PgBouncer 1.22+) supports them.
      prepare: true,
      onnotice: () => {},
    });
  }
  return globalThis[CLIENT];
}

// Opens a connection (and wakes the database if it is asleep) ahead of time,
// so the query that follows a moment later does not wait for it. Called when
// the staff login is shown. Never throws: if it fails, the real query will
// report the problem.
export async function warmDatabase() {
  try {
    await db()`select 1`;
  } catch {
    // ignored
  }
}

// Postgres error code for "a row like this already exists".
export const UNIQUE_VIOLATION = "23505";
