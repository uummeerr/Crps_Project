import "server-only";
import { db } from "./db";

// The doctor's shifts (the shifts table in db/schema.sql): when patients can
// book a call. Set by the receptionist at /manage/receptionist/timings and read
// by the "Book a Call" form on the contact page.

// Shifts from `first` to `last` (inclusive), as { "YYYY-MM-DD": [{ starts, ends }] }.
export async function shiftsBetween(first, last) {
  const rows = await db()`
    select day::text as day, starts, ends from shifts
    where day between ${first} and ${last}
    order by day, starts
  `;
  const byDay = {};
  for (const row of rows) (byDay[row.day] ??= []).push({ starts: row.starts, ends: row.ends });
  return byDay;
}

export async function shiftsOn(date) {
  return (await shiftsBetween(date, date))[date] ?? [];
}

// Replaces the shifts on each of `dates` with those in `byDay` (a date
// missing from `byDay` ends up with none), all at once.
export async function replaceShifts(dates, byDay) {
  await db().begin(async (sql) => {
    await sql`delete from shifts where day = any(${dates}::date[])`;
    const rows = dates.flatMap((day) => (byDay[day] ?? []).map(({ starts, ends }) => ({ day, starts, ends })));
    if (rows.length) await sql`insert into shifts ${sql(rows, "day", "starts", "ends")}`;
  });
}

// How many open (not cancelled) requests there are on each date in a range.
export async function requestsBetween(first, last) {
  const rows = await db()`
    select slot_date::text as day, count(*)::int as count from leads
    where slot_date between ${first} and ${last} and status <> 'cancelled'
    group by slot_date
  `;
  return Object.fromEntries(rows.map((row) => [row.day, row.count]));
}
