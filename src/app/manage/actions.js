"use server";

import { redirect } from "next/navigation";
import { endSession, isKnownDevice, isRole, rememberDevice, startSession, verifyPassword } from "@/lib/auth";
import { warmDatabase } from "@/lib/db";
import { allowLoginAttempt, clearLoginAttempts } from "@/lib/rate-limit";

export async function login(_previous, formData) {
  const role = String(formData.get("role") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!isRole(role)) return { error: "Choose Doctor or Receptionist." };

  // Counted before the password is checked, one after the other: that is what
  // stops many guesses sent at the same moment (see allowLoginAttempt).
  if (!(await allowLoginAttempt(role, await isKnownDevice(role)))) {
    return { role, error: "Too many login attempts. Wait 15 minutes, then try again." };
  }
  if (!(await verifyPassword(role, password))) {
    return { role, error: "That password is not right for this login." };
  }
  await clearLoginAttempts(role);
  await startSession(role);
  await rememberDevice(role);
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
