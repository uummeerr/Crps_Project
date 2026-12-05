"use server";

import { shiftsBetween, shiftsOn } from "@/lib/availability";
import { UNIQUE_VIOLATION } from "@/lib/db";
import { createLead, normaliseWhatsapp, takenTimes } from "@/lib/leads";
import { isLimited, recordAttempt } from "@/lib/rate-limit";
import { bookingRange, isBookableDate, slotsOn } from "@/lib/slots";

// Server side of the "Book a Call" form on the contact page
// (src/components/BookCall.js).

// Most booking requests one visitor can send in an hour.
const REQUESTS_PER_HOUR = 5;

// The dates the calendar lets patients pick: those in the booking window on
// which the receptionist has added shifts with a slot still to come.
export async function getOpenDates() {
  const { first, last } = bookingRange();
  const byDay = await shiftsBetween(first, last);
  return Object.keys(byDay).filter((day) => slotsOn(day, byDay[day]).length > 0);
}

// The free times on `date`, for the time buttons in the form.
export async function getOpenTimes(date) {
  date = String(date ?? "");
  if (!isBookableDate(date)) return [];
  const [shifts, taken] = await Promise.all([shiftsOn(date), takenTimes(date)]);
  return slotsOn(date, shifts).filter((time) => !taken.has(time));
}

// Saves a booking request. Returns { ok: true, date, time } or { error,
// fieldErrors }, which the form shows.
export async function requestCall(_previous, formData) {
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  const whatsapp = normaliseWhatsapp(formData.get("whatsapp"));
  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const values = { name, whatsapp: String(formData.get("whatsapp") ?? ""), date, time };

  // A hidden field people never see. Anything filled in here is a bot: say it
  // worked and save nothing.
  if (String(formData.get("website") ?? "")) return { ok: true, date, time };

  const fieldErrors = {};
  if (name.length < 2 || name.length > 80) fieldErrors.name = "Enter the patient's name.";
  if (!whatsapp) fieldErrors.whatsapp = "Enter a WhatsApp number with its country code, e.g. +91 98765 43210.";

  // The three lookups go to the database together (one wait instead of three):
  // the day's shifts, whether this visitor has sent too many requests, and
  // the times already taken that day.
  const bookable = isBookableDate(date);
  const [shifts, limited, taken] = bookable
    ? await Promise.all([shiftsOn(date), isLimited("book", REQUESTS_PER_HOUR, 60), takenTimes(date)])
    : [[], false, new Set()];

  // Only a slot inside one of the shifts the receptionist set can be booked.
  const slots = bookable ? slotsOn(date, shifts) : [];
  if (!slots.length) fieldErrors.date = "Choose a date from the calendar.";
  else if (!slots.includes(time)) fieldErrors.time = "Choose one of the times shown.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  if (limited) {
    return { error: "Too many requests from this connection. Please message us on WhatsApp instead.", values };
  }
  if (taken.has(time)) {
    await recordAttempt("book");
    return { fieldErrors: { time: "Someone has just taken that time. Please choose another." }, values, refreshTimes: true };
  }
  try {
    // Counted towards the hourly limit and saved, side by side.
    await Promise.all([recordAttempt("book"), createLead({ name, whatsapp, date, time })]);
  } catch (error) {
    if (error?.code === UNIQUE_VIOLATION) {
      return { fieldErrors: { time: "Someone has just taken that time. Please choose another." }, values, refreshTimes: true };
    }
    console.error("Saving a booking request failed", error?.code ?? error?.message);
    return { error: "Your request could not be sent. Please try again, or message us on WhatsApp.", values };
  }
  return { ok: true, date, time };
}
