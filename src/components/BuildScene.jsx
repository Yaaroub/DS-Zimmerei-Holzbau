"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export const clamp = (v) => Math.max(0, Math.min(1, v));
// Teil-Fortschritt für Element i von n innerhalb eines Schritts
export const stagger = (v, i, n) => clamp(v * n - i);
// Hilfen für SVG-Bewegungen
export const growX = (v, origin = "left") => ({ transform: `scaleX(${v})`, transformOrigin: origin, transformBox: "fill-box" });
export const growY = (v, origin = "bottom") => ({ transform: `scaleY(${v})`, transformOrigin: origin, transformBox: "fill-box" });
export const drop = (v, dy = -40) => ({ opacity: v, transform: `translateY(${(1 - v) * dy}px)` });
export const slide = (v, dx = 80) => ({ opacity: v, transform: `translateX(${(1 - v) * dx}px)` });
export const draw = (v) => ({ strokeDasharray: 1, strokeDashoffset: 1 - v });

export function SceneDefs() {
  return (
    <defs>
      <pattern id="bs-fibre" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="10" height="10" fill="#c9a874" />
        <line x1="0" y1="0" x2="0" y2="10" stroke="#b08d58" strokeWidth="3" />
      </pattern>
      <pattern id="bs-soft" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#d8c08f" />
        <path d="M0 7 Q3.5 3 7 7 T14 7" fill="none" stroke="#bfa16c" strokeWidth="1.5" />
      </pattern>
      <pattern id="bs-osb" width="24" height="16" patternUnits="userSpaceOnUse">
        <rect width="24" height="16" fill="#cfa76a" />
        <path d="M2 4h7M13 9h8M4 13h6M15 3h5" stroke="#b48a4e" strokeWidth="2" />
      </pattern>
      <pattern id="bs-brick" width="40" height="20" patternUnits="userSpaceOnUse">
        <rect width="40" height="20" fill="rgba(255,255,255,.06)" />
        <path d="M0 0H40M0 10H40M10 0V10M30 10V20" stroke="rgba(255,255,255,.16)" strokeWidth="1" />
      </pattern>
      <pattern id="bs-roof" width="30" height="18" patternUnits="userSpaceOnUse">
        <rect width="30" height="18" fill="#2f3533" />
        <path d="M0 17H30M15 0V9M0 9H30M0 0V9" stroke="rgba(255,255,255,.12)" strokeWidth="1.2" />
      </pattern>
      <linearGradient id="bs-tile" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a524f" />
        <stop offset="1" stopColor="#262b29" />
      </linearGradient>
      <marker id="bs-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="#e07a52" />
      </marker>
      <marker id="bs-vent-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="#96c8d7" />
      </marker>
    </defs>
  );
}

export function Labels({ items, s }) {
  return (
    <g className="rb-labels">
      {items.map((item) => {
        const show = (s[item.step] ?? 0) > 0.6;
        const end = item.anchor === "end" ? item.x + 8 : item.x - 8;
        return (
          <g key={item.label} style={{ opacity: show ? 1 : 0 }}>
            <path d={`M ${item.at[0]} ${item.at[1]} L ${end} ${item.y - 5}`} />
            <circle cx={item.at[0]} cy={item.at[1]} r="3.5" />
            <text x={item.x} y={item.y} textAnchor={item.anchor || "start"}>{item.label}</text>
          </g>
        );
      })}
    </g>
  );
}

export default function BuildScene({ eyebrow, title, em, steps, link, ariaLabel, render }) {
  const ref = useRef(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const node = ref.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (reduced) return setP(1);
      const rect = node.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      setP(Math.round((total > 0 ? clamp(-rect.top / total) : 1) * 400) / 400);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const n = steps.length;
  const s = steps.map((_, i) => clamp((p - i / n) * n));
  const active = Math.min(n - 1, Math.floor(p * n));

  return (
    <section ref={ref} className="roof-build" style={{ height: `${Math.max(260, n * 52)}vh` }} aria-label={ariaLabel || title}>
      <div className="roof-build-sticky">
        <div className="page-wrap roof-build-grid">
          <div className="roof-build-copy">
            <p className="eyebrow">{eyebrow}</p>
            <h2>{title}<br /><em>{em}</em></h2>
            <ol className="roof-build-steps">
              {steps.map((step, i) => (
                <li key={step.title} className={i === active ? "is-active" : i < active ? "is-done" : undefined}>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            {link ? <Link href={link.href} className="text-link">{link.label}</Link> : null}
          </div>
          <div className="roof-build-stage">
            <svg viewBox="0 0 1000 620" role="img" aria-label={ariaLabel || title}>
              <SceneDefs />
              {render(s, p)}
            </svg>
            <div className="roof-build-meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${p})` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
