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

// How many tries a login gets within LOGIN_MINUTES.
const LOGIN_MINUTES = 15;
// From one visitor, for one role.
const LOGIN_TRIES_PER_VISITOR = 8;
// For one role, from all visitors together, so that guessing from many
// connections at once does not help. Devices that have logged in as this role
// before are not held to this one: a stranger must not be able to use up the
// tries and lock the clinic out.
const LOGIN_TRIES_PER_ROLE = 40;

// Saves one attempt under `key`, then returns how many there have been.
//
// Saving comes first and counting after it, as two separate queries. So of
// many attempts sent at the same moment, each one sees those saved before it,
// and no more than the limit get through. Do not merge the two queries or run
// them side by side.
async function countLoginAttempt(key) {
  const sql = db();
  await sql`insert into rate_hits (key) values (${key})`;
  const [{ count }] = await sql`
    select count(*)::int as count from rate_hits
    where key = ${key} and created_at > now() - make_interval(mins => ${LOGIN_MINUTES})
  `;
  return count;
}

// Counts one login attempt for `role` and returns whether it may go ahead.
// Wait for the answer BEFORE checking the password.
export async function allowLoginAttempt(role, knownDevice) {
  const visitorTries = await countLoginAttempt(`login:${role}:${await visitorHash()}`);
  // Stop here, so that one blocked visitor can't use up the role's tries.
  if (visitorTries > LOGIN_TRIES_PER_VISITOR) return false;
  return knownDevice || (await countLoginAttempt(`login:${role}`)) <= LOGIN_TRIES_PER_ROLE;
}

// After a correct password: this visitor starts again from zero for this role.
export async function clearLoginAttempts(role) {
  await db()`delete from rate_hits where key = ${`login:${role}:${await visitorHash()}`}`;
}
