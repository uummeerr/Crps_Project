"use client";

import Image from "next/image";
import { useEffect } from "react";
import { site } from "@/content/site";

// The opening shown once per browser session: the clinic's logo and name
// set in, a ring draws itself around the logo, then the cover lifts to reveal
// the page.
//
// It is all CSS (see "Intro" in motion.css). A tiny script in layout.js marks
// <html data-intro="play"> on the first page of a session, before anything is
// painted; the cover is only visible while that mark is there, and the hero's
// own entrance waits for it. This component's one job is to remove the mark
// afterwards, so later pages in the same visit open normally.
//
// Never shown without JavaScript or with reduced motion.

// The cover takes about 2.2s; the hero's entrance has finished by about 4.3s.
const CLEAR_AFTER_MS = 4500;

export default function Intro() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return undefined;
    const timer = window.setTimeout(() => {
      delete root.dataset.intro;
    }, CLEAR_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-inner">
        <span className="intro-logo">
          <Image src="/images/relief-pain-services-logo.png" alt="" width={128} height={128} loading="eager" />
          {/* pathLength makes the ring 1 long, so the CSS can draw it from 1 to 0. */}
          <svg viewBox="0 0 100 100" fill="none">
            <circle className="track" cx="50" cy="50" r="48.5" />
            <circle className="ring" cx="50" cy="50" r="48.5" pathLength="1" />
          </svg>
        </span>
        <span className="intro-name">{site.clinic.name}</span>
      </div>
    </div>
  );
}
