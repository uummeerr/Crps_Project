import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./db";

// Limits how often one visitor can try something (a login, a booking request).
// Attempts are counted in the rate_hits table so the limit holds across all of
// Vercel's servers. The visitor's address is stored only as a one-way hash.

async function visitorHash() {
  const list = await headers();
  const ip = list.get("x-forwarded-for")?.split(",")[0].trim() || list.get("x-real-ip") || "unknown";
  return createHash("sha256")
    .update(`${ip}|${process.env.SESSION_SECRET ?? ""}`)
    .digest("hex")
    .slice(0, 32);
}

// True when this visitor has made `limit` or more `action` attempts in the
// last `minutes`.
export async function isLimited(action, limit, minutes) {
  const key = `${action}:${await visitorHash()}`;
  const [{ count }] = await db()`
    select count(*)::int as count from rate_hits
    where key = ${key} and created_at > now() - make_interval(mins => ${minutes})
  `;
  return count >= limit;
}

export async function recordAttempt(action) {
  const sql = db();
  const key = `${action}:${await visitorHash()}`;
  await sql`insert into rate_hits (key) values (${key})`;
  // Clear out old rows now and then.
  if (Math.random() < 0.05) await sql`delete from rate_hits where created_at < now() - interval '1 day'`;
}
