// Turns a password into the scrambled form stored in Vercel's settings as
// DOCTOR_PASSWORD_HASH or RECEPTIONIST_PASSWORD_HASH. The password itself is
// never stored anywhere.
//
//   node scripts/hash-password.mjs 'the-new-password'
//
// Must match verifyPassword() in src/lib/auth.js.

import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error("Give a password of at least 10 characters: node scripts/hash-password.mjs 'the-new-password'");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
console.log(`${salt.toString("hex")}.${hash.toString("hex")}`);
