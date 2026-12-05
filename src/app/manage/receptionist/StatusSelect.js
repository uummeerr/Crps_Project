"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Check, ChevronDown, LoaderCircle } from "lucide-react";
import { changeLeadStatus } from "./actions";

// The status of one request: a coloured pill that opens a short menu. Saves as
// soon as a status is picked. The menu sits in the browser's top layer (the
// popover attribute), so the table around it can't cut it off.
export default function StatusSelect({ id, status, statuses, patient }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const button = useRef(null);
  const menu = useRef(null);
  const menuId = useId();
  const current = statuses.find((item) => item.key === value) ?? statuses[0];

  function pick(next) {
    menu.current?.hidePopover();
    button.current?.focus();
    if (next === value) return;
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

  // Place the menu under the pill (or above it near the bottom of the screen),
  // and close it when the page scrolls or resizes.
  useEffect(() => {
    const list = menu.current;
    if (!list) return;
    function close() {
      list.hidePopover();
    }
    // Hidden until placed, so it never flashes in the middle of the screen.
    function onBeforeToggle(event) {
      if (event.newState === "open") list.style.visibility = "hidden";
    }
    function onToggle(event) {
      const open = event.newState === "open";
      button.current?.setAttribute("aria-expanded", String(open));
      if (!open) {
        window.removeEventListener("scroll", close, true);
        window.removeEventListener("resize", close);
        return;
      }
      const at = button.current.getBoundingClientRect();
      const height = list.offsetHeight;
      const width = list.offsetWidth;
      const below = at.bottom + 8 + height <= window.innerHeight;
      list.style.top = `${below ? at.bottom + 8 : Math.max(8, at.top - 8 - height)}px`;
      list.style.left = `${Math.min(Math.max(8, at.left), window.innerWidth - width - 8)}px`;
      list.style.visibility = "";
      list.querySelector('[aria-checked="true"]')?.focus();
      window.addEventListener("scroll", close, true);
      window.addEventListener("resize", close);
    }
    list.addEventListener("beforetoggle", onBeforeToggle);
    list.addEventListener("toggle", onToggle);
    return () => {
      list.removeEventListener("beforetoggle", onBeforeToggle);
      list.removeEventListener("toggle", onToggle);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, []);

  // Up and down arrows move between the choices.
  function onMenuKey(event) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...menu.current.querySelectorAll('[role="menuitemradio"]')];
    const at = items.indexOf(document.activeElement);
    const next = event.key === "ArrowDown" ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <span className="status-select" data-status={current.key}>
      <button
        ref={button}
        type="button"
        className="status-pill"
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-expanded="false"
        aria-label={`Status of the request from ${patient}: ${current.label}. Change status`}
        aria-busy={saving}
        disabled={saving}
      >
        {saving ? <LoaderCircle className="status-spin" aria-hidden="true" /> : <span className="status-dot" aria-hidden="true" />}
        <span>{saving ? "Saving…" : current.label}</span>
        <ChevronDown className="status-caret" aria-hidden="true" />
      </button>

      <ul ref={menu} id={menuId} popover="auto" role="menu" className="status-menu" aria-label="Change status" onKeyDown={onMenuKey}>
        {statuses.map((item) => (
          <li key={item.key} role="none">
            <button
              type="button"
              role="menuitemradio"
              aria-checked={item.key === current.key}
              data-status={item.key}
              onClick={() => pick(item.key)}
            >
              <span className="status-dot" aria-hidden="true" />
              <span className="status-text">
                <strong>{item.label}</strong>
                {item.note ? <small>{item.note}</small> : null}
              </span>
              {item.key === current.key ? <Check className="status-check" aria-hidden="true" /> : null}
            </button>
          </li>
        ))}
      </ul>

      {error ? (
        <small className="field-error" role="alert">
          {error}
        </small>
      ) : null}
    </span>
  );
}
