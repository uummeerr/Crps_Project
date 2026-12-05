"use server";

import { redirect } from "next/navigation";
import { endSession, isRole, startSession, verifyPassword } from "@/lib/auth";
import { isLimited, recordAttempt } from "@/lib/rate-limit";

// Wrong passwords one visitor may try in 15 minutes before being made to wait.
const FAILED_LOGINS = 8;

export async function login(_previous, formData) {
  const role = String(formData.get("role") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!isRole(role)) return { error: "Choose Doctor or Receptionist." };

  if (await isLimited("login", FAILED_LOGINS, 15)) {
    return { role, error: "Too many wrong passwords. Wait 15 minutes, then try again." };
  }
  if (!verifyPassword(role, password)) {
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
