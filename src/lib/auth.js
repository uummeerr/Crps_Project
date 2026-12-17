import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  DEVICE_COOKIE,
  DEVICE_DAYS,
  ROLES,
  SESSION_COOKIE,
  SESSION_HOURS,
  isDeviceToken,
  readSessionToken,
  signDevice,
  signSession,
} from "./session-token";

// Staff logins for /manage. There are two accounts, one per role, and their
// passwords are stored scrambled in Vercel's settings:
//   DOCTOR_PASSWORD_HASH, RECEPTIONIST_PASSWORD_HASH
// Make a new one with: node scripts/hash-password.mjs 'the-new-password'
//
// Every page and every server action under /manage calls requireRole() itself.
// src/proxy.js only redirects early for convenience; it is not the lock.

const HASH_ENV = {
  doctor: "DOCTOR_PASSWORD_HASH",
  receptionist: "RECEPTIONIST_PASSWORD_HASH",
};

export function isRole(value) {
  return ROLES.includes(value);
}

const scryptAsync = promisify(scrypt);

// True when `password` matches the stored hash for `role`.
// Format of the hash: "<salt hex>.<scrypt hash hex>" (scripts/hash-password.mjs).
// Call allowLoginAttempt() (src/lib/rate-limit.js) first.
export async function verifyPassword(role, password) {
  const stored = process.env[HASH_ENV[role]];
  if (!stored || typeof password !== "string" || !password) return false;
  const [saltHex, hashHex] = stored.split(".");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

export async function startSession(role) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await signSession(role), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

// Remembers that this device has logged in as `role`. Kept after logging out.
export async function rememberDevice(role) {
  (await cookies()).set(DEVICE_COOKIE, await signDevice(role), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/manage",
    maxAge: DEVICE_DAYS * 24 * 60 * 60,
  });
}

export async function isKnownDevice(role) {
  return isDeviceToken((await cookies()).get(DEVICE_COOKIE)?.value, role);
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

// The logged-in role, or null.
export async function currentRole() {
  return readSessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

// Stops here and sends the visitor to the login page unless they are logged
// in as `role`.
export async function requireRole(role) {
  if ((await currentRole()) !== role) redirect("/manage");
}
