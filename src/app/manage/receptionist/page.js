import { Suspense } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/chrome/PageTransition";
import { requireRole } from "@/lib/auth";
import { LEAD_STATUSES, confirmationHref, countLeadsByStatus, isLeadStatus, listLeads } from "@/lib/leads";
import { formatDate, formatTime } from "@/lib/slots";
import StaffBar from "../StaffBar";
import ReceptionNav from "./ReceptionNav";
import MessageSentSwitch from "./MessageSentSwitch";
import StatusSelect from "./StatusSelect";

export const metadata = { title: "Call requests" };

const received = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

export default function ReceptionistPage({ searchParams }) {
  return (
    <PageTransition>
      <PageHeader
        className="page-head-compact manage-head"
        title="Call requests."
        accent="requests."
        intro="Requests sent with “Book a Call” on the contact page, newest first. Times are India Standard Time."
      >
        <ReceptionNav current="requests" />
      </PageHeader>
      <section className="section white tight">
        <div className="wrap">
          <Suspense fallback={<p className="manage-muted">Loading requests…</p>}>
            <Leads searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </PageTransition>
  );
}

async function Leads({ searchParams }) {
  await requireRole("receptionist");
  const { status: wanted } = await searchParams;
  const status = isLeadStatus(wanted) ? wanted : null;
  const [leads, counts] = await Promise.all([listLeads(status), countLeadsByStatus()]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const tabs = [{ key: null, label: "All", count: total }, ...LEAD_STATUSES.map((item) => ({ ...item, count: counts[item.key] ?? 0 }))];

  return (
    <>
      <StaffBar role="receptionist" />

      <nav className="filter-tabs" aria-label="Filter by status">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.key ? `/manage/receptionist?status=${tab.key}` : "/manage/receptionist"}
            aria-current={tab.key === status ? "page" : undefined}
          >
            {tab.label} <span>{tab.count}</span>
          </Link>
        ))}
      </nav>

      {leads.length === 0 ? (
        <p className="manage-empty">
          {status ? "No requests with this status." : "No requests yet. They appear here when a patient uses “Book a Call”."}
        </p>
      ) : (
        <div className="manage-table-wrap">
          <table className="manage-table leads-table">
            <thead>
              <tr>
                <th scope="col">Patient</th>
                <th scope="col">WhatsApp</th>
                <th scope="col">Requested slot</th>
                <th scope="col">Received</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <th scope="row" data-label="Patient">
                    {lead.patient_name}
                  </th>
                  <td data-label="WhatsApp">
                    <div className="wa-cell">
                    <a
                      className="wa-link"
                      href={confirmationHref(lead)}
                      target="_blank"
                      rel="noreferrer"
                      title="Opens WhatsApp with the confirmation message typed in, ready to send"
                    >
                      <MessageCircle aria-hidden="true" />
                      {lead.whatsapp}
                    </a>
                    <MessageSentSwitch id={lead.id} sent={lead.message_sent} patient={lead.patient_name} />
                    </div>
                  </td>
                  <td data-label="Requested slot">
                    <strong>{formatDate(lead.slot_date)}</strong>
                    <br />
                    {formatTime(lead.slot_time)} IST
                  </td>
                  <td data-label="Received">{received.format(lead.created_at)}</td>
                  <td data-label="Status">
                    <StatusSelect
                      id={lead.id}
                      status={lead.status}
                      reason={lead.cancel_reason}
                      statuses={LEAD_STATUSES}
                      patient={lead.patient_name}
                      slot={`${formatDate(lead.slot_date)}, ${formatTime(lead.slot_time)} IST`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
