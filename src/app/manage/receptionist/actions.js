"use server";

import { refresh } from "next/cache";
import { requireRole } from "@/lib/auth";
import { isLeadStatus, setLeadStatus } from "@/lib/leads";

export async function changeLeadStatus(id, status) {
  await requireRole("receptionist");
  const leadId = Number(id);
  if (!Number.isInteger(leadId) || leadId < 1 || !isLeadStatus(status)) {
    return { error: "That change could not be saved." };
  }
  await setLeadStatus(leadId, status);
  refresh();
  return { ok: true };
}
