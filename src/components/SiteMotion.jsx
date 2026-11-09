"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Elemente, die beim Scrollen weich einblenden (Text & Karten)
const REVEAL = [
  ".section-head",
  ".editorial-intro > div",
  ".editorial-portfolio-grid > *",
  ".editorial-portfolio-grid > div > *",
  ".project-grid > *",
  ".project-story article",
  ".project-scope li",
  ".editorial-portrait > div:last-child",
  ".editorial-region-grid > div",
  ".before-after-feature > *",
  ".final-cta .page-wrap > *",
  ".page-intro .page-wrap > *",
  ".region-explorer",
  ".editorial-services .page-wrap > *",
  ".faq-list > *",
];

// Bilder, die sich beim Einblenden aufziehen
const WIPE = [
  ".archive-project-media",
  ".editorial-project-image",
  ".editorial-portrait-image",
  ".gallery-grid figure",
  ".comparison-frame",
];

export default function SiteMotion() {
  const pathname = usePathname();

  // Scroll-Fortschritt + leichte Parallaxe für Hero-Bilder
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--mo-progress", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      root.style.setProperty("--mo-scroll", `${Math.min(window.scrollY, 1200)}px`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Einblenden beim Scrollen – wird bei jedem Seitenwechsel neu angewendet
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const root = document.documentElement;
    root.classList.add("mo-ready");

    const mark = (selectors, className) => {
      const found = [];
      document.querySelectorAll(selectors.join(",")).forEach((node) => {
        if (node.classList.contains("mo-in") || node.closest(".home-hero")) return;
        node.classList.add(className);
        const siblings = node.parentElement ? [...node.parentElement.children].filter((child) => child.classList.contains(className)) : [];
        node.style.setProperty("--mo-i", String(Math.max(0, siblings.indexOf(node)) % 6));
        found.push(node);
      });
      return found;
    };

    const nodes = [...mark(REVEAL, "mo-rise"), ...mark(WIPE, "mo-wipe"), ...mark([".final-cta"], "mo-roof")];
    // Bilder mit clip-path gelten für den Observer als unsichtbar – daher das Elternelement beobachten.
    const targets = new Map();
    nodes.forEach((node) => {
      const target = node.classList.contains("mo-wipe") && node.parentElement ? node.parentElement : node;
      targets.set(target, [...(targets.get(target) || []), node]);
    });
    const reveal = (target) => (targets.get(target) || []).forEach((node) => node.classList.add("mo-in"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    targets.forEach((_, target) => {
      // Was beim Laden schon sichtbar ist, nicht erst verstecken
      const rect = target.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) reveal(target);
      else observer.observe(target);
    });
    return () => observer.disconnect();
  }, [pathname]);

  return <div className="mo-progress" aria-hidden="true" />;
}
