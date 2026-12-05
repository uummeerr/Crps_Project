// Works out which times can be booked from the shifts the receptionist set
// (src/lib/availability.js) and the rules in src/content/booking.js. Used by
// the booking form in the browser and checked again on the server before a
// request is saved.
//
// Dates are "YYYY-MM-DD" and times "HH:MM", both in India time.

import { booking } from "@/content/booking";

const IST_OFFSET_MINUTES = 5 * 60 + 30;

export function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// The date and minute of the day in India right now.
export function indiaNow(now = new Date()) {
  const shifted = new Date(now.getTime() + IST_OFFSET_MINUTES * 60 * 1000);
  return {
    date: shifted.toISOString().slice(0, 10),
    minute: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

export function addDays(date, count) {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + count);
  return day.toISOString().slice(0, 10);
}

export function weekday(date) {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

// "HH:MM", 00:00 to 23:59.
export function isTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value ?? ""));
}

export function isDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value ?? "")) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

// The Monday of the week `date` is in.
export function weekStart(date) {
  return addDays(date, -((weekday(date) + 6) % 7));
}

// Every slot start time inside the shifts of one day: [{ starts, ends }].
// A slot must end by the end of its shift.
export function slotsIn(shifts) {
  const times = new Set();
  for (const shift of shifts) {
    for (let at = toMinutes(shift.starts); at + booking.slotMinutes <= toMinutes(shift.ends); at += booking.slotMinutes) {
      times.add(toTime(at));
    }
  }
  return [...times].sort();
}

// The slot start times on `date` from that day's shifts, leaving out those in
// the past (or too soon), and none at all if the date is out of range.
export function slotsOn(date, shifts, now = new Date()) {
  if (!isBookableDate(date, now)) return [];
  const today = indiaNow(now);
  const times = slotsIn(shifts);
  if (date !== today.date) return times;
  return times.filter((time) => toMinutes(time) >= today.minute + booking.noticeMinutes);
}

// A date patients may book on, if the receptionist has added shifts to it.
export function isBookableDate(date, now = new Date()) {
  if (!isDate(date)) return false;
  const { first, last } = bookingRange(now);
  return date >= first && date <= last;
}

// The Mondays of the weeks the receptionist can change: this week and the
// next few.
export function editableWeeks(now = new Date()) {
  const first = weekStart(indiaNow(now).date);
  return { first, last: addDays(first, (booking.weeksAhead - 1) * 7) };
}

// The dates that can be shown in the calendar, from today on.
export function bookingRange(now = new Date()) {
  const first = indiaNow(now).date;
  return { first, last: addDays(first, booking.daysAhead - 1) };
}

// "Mon 8 Dec 2026" and "10:30 am", for showing to people.
export function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours < 12 ? "am" : "pm";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}
