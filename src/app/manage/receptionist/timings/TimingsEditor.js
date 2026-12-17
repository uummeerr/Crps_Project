"use client";

import { startTransition, useActionState, useCallback, useRef, useState } from "react";
import { CalendarRange } from "lucide-react";
import { booking } from "@/content/booking";
import { formatDate, formatTime } from "@/lib/slots";
import { saveRange } from "../actions";
import Spinner from "@/components/Spinner";
import WeekEditor from "./WeekEditor";

// The timings page: the same hours for many days at once (a first and a last
// date), and under it the week, where single days can be changed.
//
//   first, last  the dates that can be set
//   until        the last date offered at first
//   children     the week switcher, shown between the two
export default function TimingsEditor({ week, days, first, last, until, children }) {
  const [state, formAction, saving] = useActionState(async (previous, formData) => {
    const result = await saveRange(previous, formData);
    // `version` changes only when something was saved.
    return { ...result, version: result?.ok ? result.at : (previous?.version ?? 0) };
  }, null);
  const [range, setRange] = useState({ from: first, to: until, ...booking.usualHours });
  const unsavedWeek = useRef(false);
  const onDirty = useCallback((dirty) => {
    unsavedWeek.current = dirty;
  }, []);

  function change(event) {
    const { name, value } = event.target;
    setRange((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    const { from, to, starts, ends } = range;
    if (from && to && starts && ends) {
      const question = [
        `Set ${formatTime(starts)} to ${formatTime(ends)} on every day from ${formatDate(from)} to ${formatDate(to)}?`,
        "Timings already set on these days will be replaced. Requests patients have already sent are kept.",
        unsavedWeek.current ? "The changes you have not saved in the week below will be lost." : "",
      ];
      if (!window.confirm(question.filter(Boolean).join("\n\n"))) return;
    }
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <>
      <form className="range-editor" onSubmit={submit} noValidate aria-labelledby="range-title">
        <div>
          <h2 id="range-title">Set timings for many days</h2>
          <p className="manage-muted">
            The same hours on every day from the first date to the last. You can still change single days below.
          </p>
        </div>
        <div className="range-fields">
          <div className="field">
            <label htmlFor="range-from">From date</label>
            <input id="range-from" type="date" name="from" min={first} max={last} value={range.from} onChange={change} disabled={saving} required />
          </div>
          <div className="field">
            <label htmlFor="range-to">To date</label>
            <input id="range-to" type="date" name="to" min={range.from || first} max={last} value={range.to} onChange={change} disabled={saving} required />
          </div>
          <div className="field">
            <label htmlFor="range-starts">Opens</label>
            <input id="range-starts" type="time" name="starts" value={range.starts} onChange={change} disabled={saving} required />
          </div>
          <div className="field">
            <label htmlFor="range-ends">Closes</label>
            <input id="range-ends" type="time" name="ends" value={range.ends} onChange={change} disabled={saving} required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : <CalendarRange aria-hidden="true" />}
            {saving ? "Saving…" : "Set timings"}
          </button>
        </div>
        {state?.error ? (
          <p className="form-error" role="alert">
            {state.error}
          </p>
        ) : state?.ok ? (
          <p className="form-note" role="status">
            Saved. {formatTime(state.starts)} to {formatTime(state.ends)} on {state.count === 1 ? "1 day" : `${state.count} days`},{" "}
            {formatDate(state.from)} to {formatDate(state.to)}.
          </p>
        ) : null}
      </form>

      {children}

      {/* Starts again from what is saved after the form above has saved. */}
      <WeekEditor key={state?.version ?? 0} week={week} days={days} onDirty={onDirty} />
    </>
  );
}
