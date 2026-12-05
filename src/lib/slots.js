// Works out which dates and times can be booked, from the rules in
// src/content/booking.js. Used by the booking form in the browser and checked
// again on the server before a request is saved.
//
// Dates are "YYYY-MM-DD" and times "HH:MM", both in India time.

import { booking } from "@/content/booking";

const IST_OFFSET_MINUTES = 5 * 60 + 30;

function toMinutes(time) {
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

// Every slot start time on an open day.
export function daySlots() {
  const times = [];
  for (let at = toMinutes(booking.start); at + booking.slotMinutes <= toMinutes(booking.end); at += booking.slotMinutes) {
    times.push(toTime(at));
  }
  return times;
}

// The slot start times on `date` that are not in the past (or too soon), and
// none at all if the date is closed or out of range.
export function slotsOn(date, now = new Date()) {
  if (!isOpenDate(date, now)) return [];
  const today = indiaNow(now);
  if (date !== today.date) return daySlots();
  return daySlots().filter((time) => toMinutes(time) >= today.minute + booking.noticeMinutes);
}

export function isOpenDate(date, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return false;
  const today = indiaNow(now).date;
  return date >= today && date < addDays(today, booking.daysAhead) && booking.days.includes(weekday(date));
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
