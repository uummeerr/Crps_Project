import "server-only";
import { db } from "./db";

// "Book a Call" requests (the leads table in db/schema.sql). Only the contact
// page's actions create them; only the receptionist's pages read them.

export const LEAD_STATUSES = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "done", label: "Done" },
  { key: "cancelled", label: "Cancelled" },
];

export function isLeadStatus(value) {
  return LEAD_STATUSES.some((status) => status.key === value);
}

// A WhatsApp number as "+<country code><number>", or null if it can't be one.
// A 10-digit Indian mobile number may be given without +91.
export function normaliseWhatsapp(input) {
  let value = String(input ?? "").replace(/[\s().-]/g, "");
  if (value.startsWith("00")) value = `+${value.slice(2)}`;
  if (/^0[6-9]\d{9}$/.test(value)) value = value.slice(1);
  if (/^[6-9]\d{9}$/.test(value)) value = `+91${value}`;
  return /^\+[1-9]\d{7,14}$/.test(value) ? value : null;
}

// Times already held on `date`.
export async function takenTimes(date) {
  const rows = await db()`
    select slot_time from leads where slot_date = ${date} and status <> 'cancelled'
  `;
  return new Set(rows.map((row) => row.slot_time));
}

export async function createLead({ name, whatsapp, date, time }) {
  await db()`
    insert into leads (patient_name, whatsapp, slot_date, slot_time)
    values (${name}, ${whatsapp}, ${date}, ${time})
  `;
}

// Leads for the receptionist, newest first, optionally only one status.
export async function listLeads(status) {
  const sql = db();
  return sql`
    select id, patient_name, whatsapp, slot_date::text as slot_date, slot_time, status, created_at
    from leads
    ${status ? sql`where status = ${status}` : sql``}
    order by created_at desc
    limit 500
  `;
}

export async function countLeadsByStatus() {
  const rows = await db()`select status, count(*)::int as count from leads group by status`;
  return Object.fromEntries(rows.map((row) => [row.status, row.count]));
}

export async function setLeadStatus(id, status) {
  await db()`update leads set status = ${status}, updated_at = now() where id = ${id}`;
}
