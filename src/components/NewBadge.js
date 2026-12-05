"use client";

import { useSyncExternalStore } from "react";

// How long a post counts as new after it is published.
const NEW_FOR_MS = 3 * 24 * 60 * 60 * 1000;

const noSubscribe = () => () => {};

// A "New" badge for the first 3 days after `publishedAt`. The blog pages are
// cached, so the check runs in the browser against the current time, never at
// build time; the badge goes away on its own once the 3 days are over.
export default function NewBadge({ publishedAt }) {
  const isNew = useSyncExternalStore(
    noSubscribe,
    () => {
      const age = Date.now() - Date.parse(publishedAt);
      return age >= 0 && age < NEW_FOR_MS;
    },
    () => false,
  );
  if (!isNew) return null;
  return <span className="badge-new">New</span>;
}
