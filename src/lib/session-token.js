import { SignJWT, jwtVerify } from "jose";

// The signed login token kept in the staff cookie. It says only which role is
// logged in and when the login ends. Used by src/lib/session.js and by the
// redirect check in src/proxy.js.

export const SESSION_COOKIE = "crps_staff";
export const SESSION_HOURS = 8;
export const ROLES = ["doctor", "receptionist"];

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 random characters.");
  }
  return new TextEncoder().encode(value);
}

export async function signSession(role) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secret());
}

// The role in a valid, unexpired token, or null.
export async function readSessionToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return ROLES.includes(payload.role) ? payload.role : null;
  } catch {
    return null;
  }
}
