"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CalendarClock, ChevronDown, Inbox } from "lucide-react";

// The dropdown under the receptionist's page title: switches between the call
// requests and the doctor's timings.
const VIEWS = [
  {
    key: "requests",
    href: "/manage/receptionist",
    label: "Call requests",
    note: "Requests from “Book a Call”",
    Icon: Inbox,
  },
  {
    key: "timings",
    href: "/manage/receptionist/timings",
    label: "Update timings",
    note: "The doctor's shifts for each day",
    Icon: CalendarClock,
  },
];

export default function ReceptionNav({ current }) {
  const menu = useRef(null);
  const active = VIEWS.find((view) => view.key === current) ?? VIEWS[0];

  // Close when clicking anywhere else or pressing Escape.
  useEffect(() => {
    function close(event) {
      const details = menu.current;
      if (!details?.open) return;
      if (event.type === "keydown" ? event.key === "Escape" : !details.contains(event.target)) details.open = false;
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={menu} className="view-switch" data-load style={{ "--d": "200ms" }}>
      <summary>
        <active.Icon aria-hidden="true" />
        {active.label}
        <ChevronDown className="view-switch-caret" aria-hidden="true" />
      </summary>
      <ul>
        {VIEWS.map(({ key, href, label, note, Icon }) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={key === active.key ? "page" : undefined}
              onClick={() => {
                if (menu.current) menu.current.open = false;
              }}
            >
              <Icon aria-hidden="true" />
              <span>
                <strong>{label}</strong>
                <small>{note}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
