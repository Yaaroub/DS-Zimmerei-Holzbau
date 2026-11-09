"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

export default function TimberMotionSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (reducedMotion.matches) {
        section.style.removeProperty("--timber-x");
        section.style.removeProperty("--timber-y");
        section.style.removeProperty("--timber-angle");
        return;
      }

      const bounds = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      if (bounds.bottom < 0 || bounds.top > viewportHeight) return;

      const center = bounds.top + bounds.height / 2;
      const range = (viewportHeight + bounds.height) / 2;
      const progress = Math.max(-1, Math.min(1, (viewportHeight / 2 - center) / range));
      const isMobile = window.innerWidth < 780;
      section.style.setProperty("--timber-x", `${(progress * (isMobile ? 32 : 55)).toFixed(1)}px`);
      section.style.setProperty("--timber-y", `${(progress * (isMobile ? -42 : -55)).toFixed(1)}px`);
      section.style.setProperty("--timber-angle", `${(progress * (isMobile ? -4 : -6)).toFixed(2)}deg`);
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    reducedMotion.addEventListener("change", scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      reducedMotion.removeEventListener("change", scheduleUpdate);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <section className="timber-feature" ref={sectionRef} aria-labelledby="timber-feature-title">
    <div className="page-wrap timber-feature-inner">
      <div className="timber-feature-copy">
        <p className="eyebrow">Material / Konstruktion / Handwerk</p>
        <h2 id="timber-feature-title">Jede Verbindung<br /><em>zählt.</em></h2>
        <p>Eine gute Lösung ist die, die zum Haus passt. Holzbau beginnt mit dem richtigen Detail – und mit einer Ausführung, die trägt.</p>
        <Link href="/leistungen/holzrahmenbau" className="text-link">Holzbau entdecken</Link>
      </div>
      <div className="timber-feature-visual">
        <div className="timber-feature-float">
          <Image src="/holzverbindung-freigestellt.webp" alt="Gestalterische Darstellung einer präzisen Holzverbindung aus zwei Balken" width={1400} height={700} sizes="(max-width: 780px) 100vw, 60vw" />
        </div>
      </div>
      <span className="timber-feature-note" aria-hidden="true">DS / HANDWERK MIT HOLZ</span>
    </div>
  </section>;
}
