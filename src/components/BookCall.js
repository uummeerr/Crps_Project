"use client";

import { startTransition, useActionState, useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ArrowUpRight, CalendarClock, CheckCircle2, ChevronLeft, ChevronRight, X } from "lucide-react";
import { getOpenDates, getOpenTimes, requestCall } from "@/app/contact/actions";
import { addDays, bookingRange, formatDate, formatTime, weekday } from "@/lib/slots";
import Spinner from "@/components/Spinner";

// The "Book a Call" card on the contact page. It opens a form where a patient
// gives their name and WhatsApp number and picks a date and time (IST). The
// request is saved for the receptionist (src/app/contact/actions.js), who
// confirms it on WhatsApp.

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function BookCall({ value, note }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  // The open dates, asked for as soon as the visitor reaches for the card
  // (pointer over it, keyboard focus, or a finger on it), so the calendar is
  // usually ready by the time the form opens. Asked again on the next open.
  const dates = useRef(null);

  function prepare() {
    dates.current ??= getOpenDates();
  }
  // Hands the form the request already under way (or starts one).
  const takeDates = useCallback(() => dates.current ?? getOpenDates(), []);
  function show() {
    prepare();
    setOpen(true);
    dialog.current?.showModal();
  }
  function hide() {
    dialog.current?.close();
  }

  return (
    <>
      <button
        type="button"
        className="card contact-card book-trigger"
        onClick={show}
        onPointerEnter={prepare}
        onPointerDown={prepare}
        onFocus={prepare}
        aria-haspopup="dialog"
      >
        <span className="icon-badge" aria-hidden="true">
          <CalendarClock />
        </span>
        <div>
          <span className="contact-value book-value">{value}</span>
          <p>{note}</p>
        </div>
        <ArrowUpRight className="contact-arrow" aria-hidden="true" />
      </button>

      <dialog
        ref={dialog}
        className="book-dialog"
        aria-labelledby="book-title"
        data-lenis-prevent
        onClose={() => {
          setOpen(false);
          dates.current = null;
        }}
        onClick={(event) => {
          // A click on the dimmed area outside the panel closes it.
          if (event.target === dialog.current) hide();
        }}
      >
        {open ? <BookingForm onDone={hide} takeDates={takeDates} /> : null}
      </dialog>
    </>
  );
}

function BookingForm({ onDone, takeDates }) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [times, setTimes] = useState(null);
  const [loadingTimes, startLoading] = useTransition();
  // The dates with shifts set by the receptionist; null while loading.
  const [openDates, setOpenDates] = useState(null);

  useEffect(() => {
    let current = true;
    takeDates()
      .then((dates) => current && setOpenDates(new Set(dates)))
      .catch(() => current && setOpenDates(new Set()));
    return () => {
      current = false;
    };
  }, [takeDates]);
  const [state, formAction, sending] = useActionState(async (previous, formData) => {
    const result = await requestCall(previous, formData);
    // The chosen time was taken while the form was open: show the times again.
    if (result?.refreshTimes) {
      setTime("");
      setTimes(await getOpenTimes(String(formData.get("date"))));
    }
    return result;
  }, null);

  // Sent by hand rather than with <form action>, so a failed attempt doesn't
  // reset the form and clear what was chosen.
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  function loadTimes(day) {
    setTimes(null);
    startLoading(async () => {
      const open = await getOpenTimes(day);
      setTimes(open);
    });
  }

  function pickDate(day) {
    markFixed("date");
    setDate(day);
    setTime("");
    loadTimes(day);
  }

  // An error stays shown until its field is changed.
  const [fixed, setFixed] = useState({ state: null, names: [] });
  const fixedNames = fixed.state === state ? fixed.names : [];
  const errors = Object.fromEntries(
    Object.entries(state?.fieldErrors ?? {}).filter(([name]) => !fixedNames.includes(name)),
  );
  function markFixed(name) {
    if (!name) return;
    setFixed((current) => ({ state, names: [...(current.state === state ? current.names : []), name] }));
  }

  if (state?.ok) {
    return (
      <div className="book-panel book-done" role="status">
        <CheckCircle2 className="book-done-icon" aria-hidden="true" />
        <h2 id="book-title">Request sent.</h2>
        <p>
          We have your request for <strong>{formatDate(state.date)}</strong> at{" "}
          <strong>{formatTime(state.time)} IST</strong>. The clinic will confirm it with you on WhatsApp.
        </p>
        <button type="button" className="btn btn-primary btn-plain" onClick={onDone}>
          Close
        </button>
      </div>
    );
  }

  return (
    <form
      className="book-panel"
      onSubmit={submit}
      onInput={(event) => markFixed(event.target.name)}
      noValidate
    >
      <div className="book-head">
        <div>
          <h2 id="book-title">Book a call.</h2>
          <p>Choose a time in India Standard Time (IST, UTC+5:30). The clinic will confirm it with you on WhatsApp.</p>
        </div>
        <button type="button" className="book-close" onClick={onDone} aria-label="Close">
          <X aria-hidden="true" />
        </button>
      </div>

      <div className="book-fields">
        <div className="field">
          <label htmlFor="book-name">Name of the patient</label>
          <input id="book-name"
            name="name"
            autoComplete="name"
            required
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "book-name-error" : undefined}
          />
          {errors.name ? <small id="book-name-error" className="field-error">{errors.name}</small> : null}
        </div>
        <div className="field">
          <label htmlFor="book-whatsapp">WhatsApp number</label>
          <input id="book-whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            required
            maxLength={24}
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            aria-invalid={errors.whatsapp ? true : undefined}
            aria-describedby={errors.whatsapp ? "book-whatsapp-error" : "book-whatsapp-hint"}
          />
          {errors.whatsapp ? (
            <small id="book-whatsapp-error" className="field-error">{errors.whatsapp}</small>
          ) : (
            <small id="book-whatsapp-hint">Include the country code if you are outside India.</small>
          )}
        </div>
      </div>

      <div className="book-when">
        <fieldset className="book-calendar-wrap">
          <legend>Date</legend>
          {openDates === null ? (
            <p className="book-hint">Loading the open dates…</p>
          ) : openDates.size === 0 ? (
            <p className="book-hint">
              No dates are open for booking right now. Please message the clinic on WhatsApp instead.
            </p>
          ) : (
            <Calendar selected={date} openDates={openDates} onPick={pickDate} />
          )}
          {errors.date ? <small className="field-error">{errors.date}</small> : null}
        </fieldset>

        <fieldset className="book-times" aria-busy={loadingTimes}>
          <legend>Time (IST)</legend>
          {!date ? (
            <p className="book-hint">Choose a date to see the free times.</p>
          ) : loadingTimes || times === null ? (
            <p className="book-hint">Loading times…</p>
          ) : times.length === 0 ? (
            <p className="book-hint">No times left on {formatDate(date)}. Please choose another day.</p>
          ) : (
            <div className="time-grid">
              {times.map((slot) => (
                <label key={slot} className="time-chip">
                  <input
                    type="radio"
                    name="time"
                    value={slot}
                    checked={time === slot}
                    onChange={() => setTime(slot)}
                  />
                  <span>{formatTime(slot)}</span>
                </label>
              ))}
            </div>
          )}
          {errors.time ? <small className="field-error">{errors.time}</small> : null}
        </fieldset>
      </div>

      <input type="hidden" name="date" value={date} />
      {/* Hidden from people; only bots fill it in. */}
      <div className="book-trap" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {state?.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="book-foot">
        <p>
          {date && time ? (
            <>
              <strong>{formatDate(date)}</strong>, {formatTime(time)} IST
            </>
          ) : (
            "No time chosen yet."
          )}
        </p>
        <button type="submit" className="btn btn-primary" disabled={sending}>
          {sending ? "Sending…" : "Send request"}
          <span className="btn-dot" aria-hidden="true">
            {sending ? <Spinner /> : <ArrowUpRight />}
          </span>
        </button>
      </div>
    </form>
  );
}

// A month view. Only the dates the receptionist has opened can be picked.
function Calendar({ selected, openDates, onPick }) {
  const [range] = useState(() => bookingRange());
  // Start on the month of the first open date.
  const [month, setMonth] = useState(() => ([...openDates].sort()[0] ?? range.first).slice(0, 7));

  const firstOfMonth = `${month}-01`;
  const lead = (weekday(firstOfMonth) + 6) % 7; // Monday first
  const days = [];
  for (let day = firstOfMonth; day.startsWith(month); day = addDays(day, 1)) days.push(day);

  const prevMonth = addDays(firstOfMonth, -1).slice(0, 7);
  const nextMonth = addDays(days.at(-1), 1).slice(0, 7);
  const title = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${firstOfMonth}T00:00:00Z`),
  );

  return (
    <div className="calendar">
      <div className="calendar-head">
        <button
          type="button"
          onClick={() => setMonth(prevMonth)}
          disabled={prevMonth < range.first.slice(0, 7)}
          aria-label="Previous month"
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <strong aria-live="polite">{title}</strong>
        <button
          type="button"
          onClick={() => setMonth(nextMonth)}
          disabled={nextMonth > range.last.slice(0, 7)}
          aria-label="Next month"
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="calendar-grid">
        {WEEKDAYS.map((name) => (
          <span key={name} className="calendar-weekday" aria-hidden="true">
            {name}
          </span>
        ))}
        {Array.from({ length: lead }, (_, index) => (
          <span key={`gap-${index}`} />
        ))}
        {days.map((day) => {
          const open = openDates.has(day);
          return (
            <button
              key={day}
              type="button"
              className="calendar-day"
              disabled={!open}
              aria-pressed={selected === day}
              aria-label={formatDate(day)}
              onClick={() => onPick(day)}
            >
              {Number(day.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
