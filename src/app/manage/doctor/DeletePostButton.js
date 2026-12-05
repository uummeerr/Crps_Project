"use client";

import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import { deletePost } from "./actions";
import Spinner from "@/components/Spinner";

// Deletes a post after asking first. Deleting can't be undone.
export default function DeletePostButton({ id, title }) {
  return (
    <form
      action={deletePost}
      onSubmit={(event) => {
        if (!window.confirm(`Delete “${title}”? This can't be undone.`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Submit />
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="icon-btn danger" disabled={pending}>
      {pending ? <Spinner /> : <Trash2 aria-hidden="true" />}
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
