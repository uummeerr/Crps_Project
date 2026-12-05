import "server-only";
import postgres from "postgres";

// The one connection to the Postgres database (Neon on Vercel). The address
// comes from DATABASE_URL; the tables are in db/schema.sql.
//
// The client is kept on globalThis so that hot reloading in development does
// not open a new set of connections on every edit.
export function db() {
  if (!globalThis.__crpsSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. See README.md, 'Database and logins'.");
    globalThis.__crpsSql = postgres(url, {
      max: 5,
      idle_timeout: 20,
      // Neon's pooled connections do not keep prepared statements.
      prepare: false,
      onnotice: () => {},
    });
  }
  return globalThis.__crpsSql;
}

// Postgres error code for "a row like this already exists".
export const UNIQUE_VIOLATION = "23505";
