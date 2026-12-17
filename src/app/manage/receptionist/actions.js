"use server";

import { refresh } from "next/cache";
import { booking } from "@/content/booking";
import { requireRole } from "@/lib/auth";
import { UNIQUE_VIOLATION } from "@/lib/db";
import { replaceShifts } from "@/lib/availability";
import { isLeadStatus, setLeadStatus, setMessageSent } from "@/lib/leads";
import { addDays, editableWeeks, formatDate, formatTime, indiaNow, isDate, isTime, toMinutes, weekday } from "@/lib/slots";

// Changes a request's status. "cancelled" (shown as "Patient cancelled")
// needs the reason the patient gave.
export async function changeLeadStatus(id, status, reason) {
  await requireRole("receptionist");
  const leadId = Number(id);
  if (!Number.isInteger(leadId) || leadId < 1 || !isLeadStatus(status)) {
    return { error: "That change could not be saved." };
  }
  let why = null;
  if (status === "cancelled") {
    why = String(reason ?? "").trim().replace(/\s+/g, " ");
    if (why.length < 3 || why.length > 500) return { error: "Write why the patient cancelled (3 to 500 characters)." };
  }
  try {
    await setLeadStatus(leadId, status, why);
  } catch (error) {
    // Reopening a cancelled request whose slot another patient has since taken.
    if (error?.code === UNIQUE_VIOLATION) {
      return { error: "Another patient has booked this slot since it was cancelled, so it can't be reopened." };
    }
    console.error("Changing a request's status failed", error?.code ?? error?.message);
    return { error: "That change could not be saved. Please try again." };
  }
  refresh();
  return { ok: true, reason: why };
}

// The "Message sent" switch next to each WhatsApp number.
export async function changeMessageSent(id, sent) {
  await requireRole("receptionist");
  const leadId = Number(id);
  if (!Number.isInteger(leadId) || leadId < 1 || typeof sent !== "boolean") {
    return { error: "That change could not be saved." };
  }
  await setMessageSent(leadId, sent);
  refresh();
  return { ok: true };
}

// Most shifts one day can have.
const MAX_SHIFTS = 6;

// Checks one day's shifts. Returns an error message, or null if they are fine.
function checkDay(shifts) {
  if (shifts.length > MAX_SHIFTS) return `Add at most ${MAX_SHIFTS} shifts a day.`;
  for (const shift of shifts) {
    if (!isTime(shift.starts) || !isTime(shift.ends)) return "Fill in both times of each shift.";
    if (toMinutes(shift.ends) - toMinutes(shift.starts) < booking.slotMinutes) {
      return `Each shift must end after it starts, and be at least ${booking.slotMinutes} minutes long.`;
    }
  }
  const sorted = [...shifts].sort((a, b) => a.starts.localeCompare(b.starts));
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].starts < sorted[i - 1].ends) {
      return `The shifts ${formatTime(sorted[i - 1].starts)}–${formatTime(sorted[i - 1].ends)} and ${formatTime(
        sorted[i].starts,
      )}–${formatTime(sorted[i].ends)} overlap.`;
    }
  }
  return null;
}

// Sets the same hours on every day from one date to another, replacing the
// shifts those days had. Returns { ok, from, to, count, at } or { error }.
export async function saveRange(_previous, formData) {
  await requireRole("receptionist");
  const [from, to, starts, ends] = ["from", "to", "starts", "ends"].map((name) => String(formData.get(name) ?? ""));
  const today = indiaNow().date;
  const lastDay = addDays(editableWeeks().last, 6);

  // addDays(x, 0) differs from x for a date that does not exist, like 30 Feb.
  if (![from, to].every((date) => isDate(date) && addDays(date, 0) === date)) return { error: "Choose both dates." };
  if (from < today) return { error: "The first date has already passed. Choose today or later." };
  if (to < from) return { error: "The last date must be the same as the first date or after it." };
  if (to > lastDay) return { error: `Timings can be set up to ${formatDate(lastDay)}.` };
  const problem = checkDay([{ starts, ends }]);
  if (problem) return { error: problem };

  const dates = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  try {
    await replaceShifts(dates, Object.fromEntries(dates.map((date) => [date, [{ starts, ends }]])));
  } catch (error) {
    console.error("Saving a range of shifts failed", error?.code ?? error?.message);
    return { error: "The timings could not be saved. Please try again." };
  }
  refresh();
  return { ok: true, from, to, starts, ends, count: dates.length, at: Date.now() };
}

// Saves the shifts for one week (Monday to Sunday). Days already past are left
// as they were. Returns { ok } or { error, dayErrors: { date: message } }.
export async function saveWeek(_previous, formData) {
  await requireRole("receptionist");
  const week = String(formData.get("week") ?? "");
  const { first, last } = editableWeeks();
  if (!isDate(week) || weekday(week) !== 1 || week < first || week > last) {
    return { error: "This week can no longer be changed. Reload the page." };
  }

  let input;
  try {
    input = JSON.parse(String(formData.get("shifts") ?? "{}"));
  } catch {
    input = null;
  }
  if (!input || typeof input !== "object") return { error: "The timings could not be read. Please try again." };

  const today = indiaNow().date;
  const dates = Array.from({ length: 7 }, (_, index) => addDays(week, index)).filter((date) => date >= today);
  const byDay = {};
  const dayErrors = {};
  for (const date of dates) {
    const shifts = (Array.isArray(input[date]) ? input[date] : []).map((shift) => ({
      starts: String(shift?.starts ?? ""),
      ends: String(shift?.ends ?? ""),
    }));
    const problem = checkDay(shifts);
    if (problem) dayErrors[date] = problem;
    else byDay[date] = shifts.sort((a, b) => a.starts.localeCompare(b.starts));
  }
  if (Object.keys(dayErrors).length) {
    const days = Object.keys(dayErrors).map((date) => formatDate(date)).join(", ");
    return { error: `Fix the timings on ${days}, then save again.`, dayErrors };
  }

  try {
    await replaceShifts(dates, byDay);
  } catch (error) {
    console.error("Saving shifts failed", error?.code ?? error?.message);
    return { error: "The timings could not be saved. Please try again." };
  }
  refresh();
  return { ok: true, at: Date.now() };
}
