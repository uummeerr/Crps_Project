import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/chrome/PageTransition";
import { booking } from "@/content/booking";
import { requireRole } from "@/lib/auth";
import { requestsBetween, shiftsBetween } from "@/lib/availability";
import { addDays, bookingRange, editableWeeks, indiaNow, isDate, weekStart } from "@/lib/slots";
import StaffBar from "../../StaffBar";
import ReceptionNav from "../ReceptionNav";
import TimingsEditor from "./TimingsEditor";

export const metadata = { title: "Update timings" };

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function asDate(date) {
  return new Date(`${date}T00:00:00Z`);
}

export default function TimingsPage({ searchParams }) {
  return (
    <PageTransition>
      <PageHeader
        className="page-head-compact manage-head"
        title="Update timings."
        accent="timings."
        intro={`Add the hours the doctor is available on each day. Patients can book only ${booking.slotMinutes}-minute slots inside these shifts. A day with no shifts is closed. Times are India Standard Time.`}
      >
        <ReceptionNav current="timings" />
      </PageHeader>
      <section className="section white tight">
        <div className="wrap">
          <Suspense fallback={<p className="manage-muted">Loading timings…</p>}>
            <Timings searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </PageTransition>
  );
}

async function Timings({ searchParams }) {
  await requireRole("receptionist");
  const { week: wanted } = await searchParams;
  const { first, last } = editableWeeks();
  // Next week by default: that is usually the one being planned.
  let week = isDate(wanted) ? weekStart(wanted) : addDays(first, 7);
  if (week < first) week = first;
  if (week > last) week = last;

  const weekEnd = addDays(week, 6);
  const [shifts, previous, requests] = await Promise.all([
    shiftsBetween(week, weekEnd),
    shiftsBetween(addDays(week, -7), addDays(week, -1)),
    requestsBetween(week, weekEnd),
  ]);

  const today = indiaNow().date;
  const days = DAY_NAMES.map((name, index) => {
    const date = addDays(week, index);
    return {
      date,
      name,
      label: shortDate.format(asDate(date)),
      past: date < today,
      today: date === today,
      shifts: shifts[date] ?? [],
      lastWeek: previous[addDays(date, -7)] ?? [],
      requests: requests[date] ?? 0,
    };
  });

  const which = week === first ? "This week" : week === addDays(first, 7) ? "Next week" : "Week of";
  const prev = week > first ? addDays(week, -7) : null;
  const next = week < last ? addDays(week, 7) : null;

  return (
    <>
      <StaffBar role="receptionist" />

      {/* Keyed by week, so moving to another week starts from what is saved. */}
      <TimingsEditor key={week} week={week} days={days} first={today} last={addDays(last, 6)} until={bookingRange().last}>
        <nav className="week-nav" aria-label="Choose a week">
          {prev ? (
            <Link className="icon-btn" href={`/manage/receptionist/timings?week=${prev}`} aria-label="Previous week">
              <ChevronLeft aria-hidden="true" />
              Previous
            </Link>
          ) : (
            <span className="icon-btn" aria-disabled="true">
              <ChevronLeft aria-hidden="true" />
              Previous
            </span>
          )}
          <p>
            <strong>{which}</strong>
            <span>
              {shortDate.format(asDate(week))} – {fullDate.format(asDate(weekEnd))}
            </span>
          </p>
          {next ? (
            <Link className="icon-btn" href={`/manage/receptionist/timings?week=${next}`} aria-label="Next week">
              Next
              <ChevronRight aria-hidden="true" />
            </Link>
          ) : (
            <span className="icon-btn" aria-disabled="true">
              Next
              <ChevronRight aria-hidden="true" />
            </span>
          )}
        </nav>
      </TimingsEditor>
    </>
  );
}
