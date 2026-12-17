"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { Copy, Eraser, Plus, Save, Trash2 } from "lucide-react";
import { booking } from "@/content/booking";
import { isTime, slotsIn, toMinutes } from "@/lib/slots";
import { saveWeek } from "../actions";
import Spinner from "@/components/Spinner";

// The doctor's shifts for one week, Monday to Sunday. Each day can have
// several shifts (e.g. 10:00–13:00 and 16:00–19:00); a day with none is
// closed. Nothing changes on the site until "Save week".

let nextId = 0;
const withIds = (shifts) => shifts.map((shift) => ({ ...shift, id: ++nextId }));
const strip = (byDay) =>
  JSON.stringify(Object.fromEntries(Object.entries(byDay).map(([day, list]) => [day, list.map(({ starts, ends }) => ({ starts, ends }))])));

function toTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// A sensible next shift: the usual hours on an empty day, otherwise starting
// an hour after the last one ends.
function suggestShift(shifts) {
  const last = shifts.filter((shift) => isTime(shift.ends)).at(-1);
  if (!last) return { ...booking.usualHours };
  const starts = toMinutes(last.ends) + 60;
  if (starts + 60 > 24 * 60 - 1) return { starts: "", ends: "" };
  return { starts: toTime(starts), ends: toTime(Math.min(starts + 180, 23 * 60 + 30)) };
}

// `onDirty` is told whether there are changes not saved yet.
export default function WeekEditor({ week, days, onDirty }) {
  const initial = () => Object.fromEntries(days.map((day) => [day.date, withIds(day.shifts)]));
  const [byDay, setByDay] = useState(initial);
  const [saved, setSaved] = useState(() => strip(initial()));
  const [state, formAction, saving] = useActionState(async (previous, formData) => {
    const result = await saveWeek(previous, formData);
    if (result?.ok) setSaved(String(formData.get("shifts")));
    return result;
  }, null);

  const editable = days.filter((day) => !day.past);
  const current = strip(byDay);
  const dirty = current !== saved;
  useEffect(() => onDirty?.(dirty), [dirty, onDirty]);
  const hasLastWeek = editable.some((day) => day.lastWeek.length > 0);

  function update(date, change) {
    setByDay((all) => ({ ...all, [date]: change(all[date]) }));
  }

  function copyLastWeek() {
    if (dirty && !window.confirm("Replace the timings on this page with last week's?")) return;
    setByDay((all) => ({ ...all, ...Object.fromEntries(editable.map((day) => [day.date, withIds(day.lastWeek)])) }));
  }

  function clearWeek() {
    if (!window.confirm("Remove all shifts from this week? Nothing changes until you save.")) return;
    setByDay((all) => ({ ...all, ...Object.fromEntries(editable.map((day) => [day.date, []])) }));
  }

  function submit(event) {
    event.preventDefault();
    const data = new FormData();
    data.set("week", week);
    data.set("shifts", current);
    startTransition(() => formAction(data));
  }

  const dayErrors = state?.ok ? {} : (state?.dayErrors ?? {});
  const showSaved = state?.ok && !dirty;

  return (
    <form className="week-editor" onSubmit={submit} noValidate>
      <div className="week-tools">
        <button type="button" className="icon-btn" onClick={copyLastWeek} disabled={!hasLastWeek || saving}>
          <Copy aria-hidden="true" />
          Copy last week
        </button>
        <button type="button" className="icon-btn danger" onClick={clearWeek} disabled={saving}>
          <Eraser aria-hidden="true" />
          Clear week
        </button>
      </div>

      <ol className="week-days">
        {days.map((day) => (
          <DayCard
            key={day.date}
            day={day}
            shifts={byDay[day.date]}
            error={dayErrors[day.date]}
            disabled={day.past || saving}
            onChange={(change) => update(day.date, change)}
          />
        ))}
      </ol>

      <div className="week-save" data-dirty={dirty || undefined}>
        <p role="status" aria-live="polite">
          {state?.error && !state?.ok ? (
            <span className="form-error">{state.error}</span>
          ) : dirty ? (
            "You have changes that are not saved yet."
          ) : showSaved ? (
            "Saved. Patients now see these times."
          ) : (
            "These are the saved timings."
          )}
        </p>
        <button type="submit" className="btn btn-primary" disabled={saving || !dirty}>
          {saving ? <Spinner /> : <Save aria-hidden="true" />}
          {saving ? "Saving…" : "Save week"}
        </button>
      </div>
    </form>
  );
}

function DayCard({ day, shifts, error, disabled, onChange }) {
  const valid = shifts.filter((shift) => isTime(shift.starts) && isTime(shift.ends) && shift.starts < shift.ends);
  const slots = slotsIn(valid).length;
  const errorId = `day-${day.date}-error`;

  return (
    <li
      className="day-card"
      data-past={day.past || undefined}
      data-today={day.today || undefined}
      data-closed={shifts.length === 0 || undefined}
      data-error={error ? true : undefined}
    >
      <header className="day-head">
        <h3>{day.name}</h3>
        <span className="day-date">{day.label}</span>
        <span className="day-tags">
          {day.today ? <span className="day-tag">Today</span> : null}
          {day.past ? <span className="day-tag">Past</span> : null}
          {day.requests ? (
            <span className="day-tag day-tag-busy">
              {day.requests} {day.requests === 1 ? "request" : "requests"}
            </span>
          ) : null}
        </span>
      </header>

      {shifts.length === 0 ? (
        <p className="day-closed">Closed. No calls this day.</p>
      ) : (
        <ul className="shift-list" aria-describedby={error ? errorId : undefined}>
          {shifts.map((shift, index) => (
            <li key={shift.id} className="shift-row">
              <label>
                <span>From</span>
                <input
                  type="time"
                  value={shift.starts}
                  disabled={disabled}
                  required
                  onChange={(event) =>
                    onChange((list) => list.map((item) => (item.id === shift.id ? { ...item, starts: event.target.value } : item)))
                  }
                  aria-label={`${day.name} shift ${index + 1} starts`}
                />
              </label>
              <label>
                <span>To</span>
                <input
                  type="time"
                  value={shift.ends}
                  disabled={disabled}
                  required
                  onChange={(event) =>
                    onChange((list) => list.map((item) => (item.id === shift.id ? { ...item, ends: event.target.value } : item)))
                  }
                  aria-label={`${day.name} shift ${index + 1} ends`}
                />
              </label>
              <button
                type="button"
                className="shift-remove"
                disabled={disabled}
                onClick={() => onChange((list) => list.filter((item) => item.id !== shift.id))}
                aria-label={`Remove ${day.name} shift ${index + 1}`}
                title="Remove this shift"
              >
                <Trash2 aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error ? (
        <small id={errorId} className="field-error" role="alert">
          {error}
        </small>
      ) : null}

      <footer className="day-foot">
        <span className="day-slots">{slots ? `${slots} ${slots === 1 ? "slot" : "slots"} to book` : ""}</span>
        {!day.past ? (
          <button
            type="button"
            className="icon-btn"
            disabled={disabled}
            onClick={() => onChange((list) => [...list, ...withIds([suggestShift(list)])])}
          >
            <Plus aria-hidden="true" />
            Add shift
          </button>
        ) : null}
      </footer>
    </li>
  );
}
