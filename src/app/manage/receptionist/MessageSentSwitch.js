"use client";

import { useState, useTransition } from "react";
import { changeMessageSent } from "./actions";
import Spinner from "@/components/Spinner";

// An on/off switch under each WhatsApp number: on once the confirmation
// message has been sent. Saves as soon as it is flipped.
export default function MessageSentSwitch({ id, sent, patient }) {
  const [on, setOn] = useState(sent);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  function flip() {
    const next = !on;
    setOn(next);
    setError("");
    startSaving(async () => {
      const result = await changeMessageSent(id, next);
      if (result?.error) {
        setOn(!next);
        setError(result.error);
      }
    });
  }

  return (
    <span className="sent-switch-wrap">
      <button
        type="button"
        role="switch"
        className="sent-switch"
        aria-checked={on}
        aria-busy={saving}
        disabled={saving}
        onClick={flip}
        aria-label={`Message sent to ${patient}`}
      >
        <span className="sent-track" aria-hidden="true">
          <span className="sent-thumb">{saving ? <Spinner /> : null}</span>
        </span>
        <span className="sent-label">Message sent</span>
      </button>
      {error ? (
        <small className="field-error" role="alert">
          {error}
        </small>
      ) : null}
    </span>
  );
}
