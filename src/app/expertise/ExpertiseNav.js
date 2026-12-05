"use client";

import { useEffect, useRef, useState } from "react";

export default function ExpertiseNav({ sections }) {
  const navRef = useRef(null);
  const [active, setActive] = useState(sections[0].href);

  useEffect(() => {
    const page = navRef.current.closest(".page");
    const targets = sections.map(({ href }) => page.querySelector(href));
    let frame = 0;

    function update() {
      frame = 0;
      const threshold = window.innerHeight * 0.26;
      const index = targets.findLastIndex((target) => target && target.getBoundingClientRect().top <= threshold);
      setActive(sections[Math.max(0, index)].href);
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [sections]);

  // On a tablet or phone the menu is a row of chips that scrolls sideways:
  // keep the current section's chip in view.
  useEffect(() => {
    const list = navRef.current?.querySelector("ol");
    const chip = list?.querySelector('[aria-current="location"]');
    if (!list || !chip || list.scrollWidth <= list.clientWidth) return;
    const left = chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  const middle = (sections.length - 1) / 2;

  return (
    <nav ref={navRef} className="expertise-nav" aria-label="Expertise sections" style={{ "--section-count": sections.length }}>
      <ol>
        {sections.map(({ href, label }, index) => (
          <li key={href} style={{ "--curve": `${18 * (1 - ((index - middle) / middle) ** 2)}px` }}>
            <a href={href} aria-current={active === href ? "location" : undefined}>{label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
