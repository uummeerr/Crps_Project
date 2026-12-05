"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { ArrowUpRight, Headset, Stethoscope } from "lucide-react";
import { login, warmUp } from "./actions";
import Spinner from "@/components/Spinner";

const ROLES = [
  { key: "doctor", label: "Login as Doctor", note: "Write and edit blog posts.", icon: Stethoscope },
  { key: "receptionist", label: "Login as Receptionist", note: "See and follow up call requests.", icon: Headset },
];

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, null);
  const [role, setRole] = useState(state?.role ?? "");
  const chosen = ROLES.find((item) => item.key === role);

  // Open the database connection while the password is being typed, so
  // logging in and the first page after it do not wait for it.
  useEffect(() => {
    warmUp().catch(() => {});
  }, []);

  // Sent by hand rather than with <form action>, so a failed attempt doesn't
  // reset the form and clear what was chosen.
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form className="login" onSubmit={submit}>
      <fieldset>
        <legend className="visually-hidden">Who is logging in?</legend>
        <div className="role-choice">
          {ROLES.map(({ key, label, note, icon: Icon }) => (
            <label key={key} className="card role-card">
              <input
                type="radio"
                name="role"
                value={key}
                checked={role === key}
                onChange={() => setRole(key)}
                required
              />
              <span className="icon-badge" aria-hidden="true">
                <Icon />
              </span>
              <span>
                <strong>{label}</strong>
                <small>{note}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {chosen ? (
        <div className="login-password">
          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input id="login-password"
              key={role}
              name="password"
              type="password"
              autoComplete="current-password"
              required
              autoFocus
              aria-invalid={state?.error ? true : undefined}
              aria-describedby={state?.error ? "login-error" : undefined}
            />
          </div>
          {state?.error ? (
            <p id="login-error" className="form-error" role="alert">
              {state.error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Checking…" : chosen.label}
            <span className="btn-dot" aria-hidden="true">
              {pending ? <Spinner /> : <ArrowUpRight />}
            </span>
          </button>
        </div>
      ) : (
        <p className="manage-muted">Choose who you are to continue.</p>
      )}
    </form>
  );
}
