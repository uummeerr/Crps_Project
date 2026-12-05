import "server-only";
import { site } from "@/content/site";
import { db } from "./db";
import { formatDate, formatTime } from "./slots";

// "Book a Call" requests (the leads table in db/schema.sql). Only the contact
// page's actions create them; only the receptionist's pages read them.

export const LEAD_STATUSES = [
  { key: "new", label: "New", note: "Not answered yet" },
  { key: "contacted", label: "Contacted", note: "Confirmation sent on WhatsApp" },
  { key: "done", label: "Done", note: "The call has taken place" },
  { key: "cancelled", label: "Customer cancelled", note: "Asks for the reason; frees the slot" },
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
    select id, patient_name, whatsapp, slot_date::text as slot_date, slot_time, status, message_sent, cancel_reason, created_at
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

export async function setMessageSent(id, sent) {
  await db()`update leads set message_sent = ${sent}, updated_at = now() where id = ${id}`;
}

// `reason` is kept only for "cancelled"; any other status clears it.
export async function setLeadStatus(id, status, reason = null) {
  await db()`
    update leads set status = ${status}, cancel_reason = ${status === "cancelled" ? reason : null}, updated_at = now()
    where id = ${id}
  `;
}

// The confirmation the receptionist sends on WhatsApp. Edit the wording here.
export function confirmationMessage(lead) {
  const clinic = site.practice.name;
  return [
    `Hello ${lead.patient_name},`,
    "",
    `Thank you for contacting ${clinic} and filling in the consultation form.`,
    "",
    `Your appointment with ${site.name} at ${clinic} is *confirmed*:`,
    `📅 Date: ${formatDate(lead.slot_date)}`,
    `⏰ Time: ${formatTime(lead.slot_time)} (IST)`,
    "",
    "Please keep your previous reports, scans and a list of the medicines you take ready for the consultation.",
  ].join("\n");
}

// Opens a WhatsApp chat with the patient, with the confirmation typed in.
export function confirmationHref(lead) {
  return `https://wa.me/${lead.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(confirmationMessage(lead))}`;
}
