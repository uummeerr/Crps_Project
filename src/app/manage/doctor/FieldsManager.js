"use client";

import { useActionState, useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { addField, deleteField } from "./actions";

// The fields (topics) posts can belong to: add a new one, or remove one that
// no post uses. Each field gets its own badge colour automatically.
export default function FieldsManager({ fields }) {
  const [state, formAction, adding] = useActionState(addField, null);
  const [removeError, setRemoveError] = useState("");
  const [removing, startRemoving] = useTransition();

  function remove(field) {
    if (!window.confirm(`Remove the field “${field.label}”?`)) return;
    setRemoveError("");
    startRemoving(async () => {
      const result = await deleteField(field.key);
      if (result?.error) setRemoveError(result.error);
    });
  }

  return (
    <section className="fields-manager" aria-labelledby="fields-title">
      <div className="fields-head">
        <h2 id="fields-title">Fields</h2>
        <p className="manage-muted">
          The topics a post can belong to, shown as coloured badges and filters on the blog. A field can be removed once
          no post uses it.
        </p>
      </div>

      <ul className="field-chips" aria-busy={removing}>
        {fields.map((field) => (
          <li key={field.key} className="field-chip" style={{ "--h": field.hue }}>
            <span className="field-chip-dot" aria-hidden="true" />
            <span>{field.label}</span>
            <small>
              {field.posts} {field.posts === 1 ? "post" : "posts"}
            </small>
            <button
              type="button"
              onClick={() => remove(field)}
              disabled={removing || field.posts > 0}
              title={field.posts > 0 ? "Move its posts to another field first" : `Remove ${field.label}`}
              aria-label={`Remove ${field.label}`}
            >
              <X aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {removeError ? (
        <p className="form-error" role="alert">
          {removeError}
        </p>
      ) : null}

      <form className="field-add" action={formAction}>
        <div className="field">
          <label htmlFor="new-field">New field</label>
          <input
            id="new-field"
            name="label"
            maxLength={40}
            placeholder="e.g. Headache"
            required
            aria-invalid={state?.error ? true : undefined}
            aria-describedby={state?.error ? "new-field-error" : undefined}
          />
        </div>
        <button type="submit" className="btn btn-light btn-small" disabled={adding}>
          <Plus aria-hidden="true" />
          {adding ? "Adding…" : "Add field"}
        </button>
      </form>
      {state?.error ? (
        <p id="new-field-error" className="form-error" role="alert">
          {state.error}
        </p>
      ) : state?.ok ? (
        <p className="form-note" role="status">
          “{state.label}” added. It can now be chosen in the post editor.
        </p>
      ) : null}
    </section>
  );
}
