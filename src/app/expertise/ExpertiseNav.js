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
