"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Check, Pencil, Plus, X } from "lucide-react";
import { addField, deleteField, updateField } from "./actions";
import Spinner from "@/components/Spinner";

// The fields (topics) posts can belong to: add, rename and remove them. Each
// field gets its own badge colour automatically. Removing a field keeps its
// posts; they move to "None" and show no field on the blog.
export default function FieldsManager({ fields, postsWithoutField }) {
  const [state, formAction, adding] = useActionState(addField, null);
  const [removeMessage, setRemoveMessage] = useState(null);
  const [removing, startRemoving] = useTransition();

  function remove(field) {
    const keep =
      field.posts > 0
        ? `\n\nIts ${field.posts === 1 ? "post" : `${field.posts} posts`} will stay on the blog with the field set to “None”.`
        : "";
    if (!window.confirm(`Remove the field “${field.label}”?${keep}`)) return;
    setRemoveMessage(null);
    startRemoving(async () => {
      const result = await deleteField(field.key);
      if (result?.error) setRemoveMessage({ error: result.error });
      else
        setRemoveMessage({
          note:
            result.moved > 0
              ? `“${field.label}” removed. ${result.moved === 1 ? "Its post is" : `Its ${result.moved} posts are`} now under “None”.`
              : `“${field.label}” removed.`,
        });
    });
  }

  return (
    <section className="fields-manager" aria-labelledby="fields-title">
      <div className="fields-head">
        <h2 id="fields-title">Fields</h2>
        <p className="manage-muted">
          The topics a post can belong to, shown as coloured badges and filters on the blog. Rename a field with the
          pencil. Removing a field never deletes posts: they stay on the blog with the field set to “None”.
        </p>
      </div>

      <ul className="field-chips" aria-busy={removing}>
        {fields.map((field) => (
          <FieldChip key={field.key} field={field} onRemove={() => remove(field)} removing={removing} />
        ))}
        <li className="field-chip field-chip-none" title="Posts with no field. Choose “None” in the post editor.">
          <span>None</span>
          <small>
            {postsWithoutField} {postsWithoutField === 1 ? "post" : "posts"}
          </small>
        </li>
      </ul>
      {removeMessage?.error ? (
        <p className="form-error" role="alert">
          {removeMessage.error}
        </p>
      ) : removeMessage?.note ? (
        <p className="form-note" role="status">
          {removeMessage.note}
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
          {adding ? <Spinner /> : <Plus aria-hidden="true" />}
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

// One field: its name and post count, with rename and remove buttons. Renaming
// happens in place.
function FieldChip({ field, onRemove, removing }) {
  const [editing, setEditing] = useState(false);

  if (editing) return <RenameChip field={field} onDone={() => setEditing(false)} />;

  return (
    <li className="field-chip" style={{ "--h": field.hue }}>
      <span className="field-chip-dot" aria-hidden="true" />
      <span>{field.label}</span>
      <small>
        {field.posts} {field.posts === 1 ? "post" : "posts"}
      </small>
      <span className="field-chip-tools">
        <button
          type="button"
          onClick={() => setEditing(true)}
          disabled={removing}
          title={`Rename ${field.label}`}
          aria-label={`Rename ${field.label}`}
        >
          <Pencil aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          disabled={removing}
          title={`Remove ${field.label}`}
          aria-label={`Remove ${field.label}`}
        >
          <X aria-hidden="true" />
        </button>
      </span>
    </li>
  );
}

function RenameChip({ field, onDone }) {
  const [state, formAction, saving] = useActionState(updateField, null);
  const input = useRef(null);
  const errorId = `rename-${field.key}-error`;

  useEffect(() => {
    input.current?.select();
  }, []);

  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);

  return (
    <li className="field-chip field-chip-editing" style={{ "--h": field.hue }}>
      <form action={formAction} onKeyDown={(event) => event.key === "Escape" && onDone()}>
        <input type="hidden" name="key" value={field.key} />
        <input
          ref={input}
          name="label"
          defaultValue={field.label}
          maxLength={40}
          required
          aria-label={`New name for ${field.label}`}
          aria-invalid={state?.error ? true : undefined}
          aria-describedby={state?.error ? errorId : undefined}
        />
        <button type="submit" disabled={saving} title="Save name" aria-label="Save name">
          <Check aria-hidden="true" />
        </button>
        <button type="button" onClick={onDone} disabled={saving} title="Cancel" aria-label="Cancel renaming">
          <X aria-hidden="true" />
        </button>
      </form>
      {state?.error ? (
        <small id={errorId} className="field-error" role="alert">
          {state.error}
        </small>
      ) : null}
    </li>
  );
}
