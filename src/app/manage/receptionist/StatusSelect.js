"use client";

import { useState, useTransition } from "react";
import { changeLeadStatus } from "./actions";

// The status dropdown on each request. Saves as soon as it changes.
export default function StatusSelect({ id, status, statuses, patient }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  function change(event) {
    const next = event.target.value;
    const previous = value;
    setValue(next);
    setError("");
    startSaving(async () => {
      const result = await changeLeadStatus(id, next);
      if (result?.error) {
        setValue(previous);
        setError(result.error);
      }
    });
  }

  return (
    <span className="status-select" data-status={value} aria-busy={saving}>
      <select value={value} onChange={change} disabled={saving} aria-label={`Status of the request from ${patient}`}>
        {statuses.map((item) => (
          <option key={item.key} value={item.key}>
            {item.label}
          </option>
        ))}
      </select>
      {error ? <small className="field-error">{error}</small> : null}
    </span>
  );
}
