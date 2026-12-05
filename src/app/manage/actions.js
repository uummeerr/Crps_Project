"use server";

import { redirect } from "next/navigation";
import { endSession, isRole, startSession, verifyPassword } from "@/lib/auth";
import { warmDatabase } from "@/lib/db";
import { isLimited, recordAttempt } from "@/lib/rate-limit";

// Wrong passwords one visitor may try in 15 minutes before being made to wait.
const FAILED_LOGINS = 8;

export async function login(_previous, formData) {
  const role = String(formData.get("role") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!isRole(role)) return { error: "Choose Doctor or Receptionist." };

  // The limit check (a database round trip) and the password check run side
  // by side; the answer is the same as doing them one after the other.
  const [limited, correct] = await Promise.all([isLimited("login", FAILED_LOGINS, 15), verifyPassword(role, password)]);
  if (limited) {
    return { role, error: "Too many wrong passwords. Wait 15 minutes, then try again." };
  }
  if (!correct) {
    await recordAttempt("login");
    return { role, error: "That password is not right for this login." };
  }
  await startSession(role);
  redirect(`/manage/${role}`);
}

export async function logout() {
  await endSession();
  redirect("/manage");
}

// Called by the login form as soon as it is shown, so the database connection
// is open (and the database awake) by the time the password has been typed.
// It reads nothing and needs no login.
export async function warmUp() {
  await warmDatabase();
}
