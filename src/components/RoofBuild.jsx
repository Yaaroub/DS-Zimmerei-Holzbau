"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Querschnitt eines Satteldachs, das sich beim Scrollen Schritt für Schritt aufbaut.
const RIDGE = [500, 110];
const EAVE_R = [860, 482];
const EAVE_L = [140, 482];
const STEPS = [
  { title: "Demontage", text: "Die alten Ziegel und die alte Lattung werden abgenommen." },
  { title: "Tragwerk prüfen", text: "Jeder Sparren wird geprüft. Wo nötig, wird verstärkt oder ausgewechselt." },
  { title: "Dämmung", text: "Der Sparrenquerschnitt wird gedämmt, ggf. mit Aufdopplung. Die Sanierungsdampfbremse bildet den luftdichten Abschluss und wird mit den Außenwänden verklebt." },
  { title: "Aufsparrendämmung", text: "Mehr Dämmquerschnitt, kaum Wärmebrücken über die Sparren – und gleichzeitig ein regensicheres Unterdach." },
  { title: "Konter- und Traglattung", text: "Die Konterlattung schafft die Hinterlüftung, die Traglattung trägt die Ziegel." },
  { title: "Neueindeckung", text: "Zum Schluss wird das Dach Reihe für Reihe neu eingedeckt." },
]

const clamp = (v) => Math.max(0, Math.min(1, v));
// Fortschritt einer Phase (0..1) innerhalb des Gesamtfortschritts
const phase = (p, i) => clamp((p - i / STEPS.length) * STEPS.length);

// Punkt entlang eines Sparrens, nach außen versetzt
function along(from, t, offset) {
  const [x0, y0] = RIDGE;
  const [x1, y1] = from;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const side = x1 > x0 ? 1 : -1;
  const nx = uy * side;
  const ny = -Math.abs(ux);
  return [x0 + (x1 - x0) * t + nx * offset, y0 + (y1 - y0) * t + ny * offset];
}

const line = (a, b) => `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;

function Layer({ offset, from = 0, to = 1, ...props }) {
  return (
    <>
      <path d={line(along(EAVE_L, to, offset), along(EAVE_L, from, offset))} {...props} />
      <path d={line(along(EAVE_R, from, offset), along(EAVE_R, to, offset))} {...props} />
    </>
  );
}

export default function RoofBuild() {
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
      const value = total > 0 ? clamp(-rect.top / total) : 1;
      setP(Math.round(value * 400) / 400);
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

  const s = STEPS.map((_, i) => phase(p, i));
  const active = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));
  const tiles = 14;

  return (
    <section ref={ref} className="roof-build" aria-label="So wird ein Dach saniert">
      <div className="roof-build-sticky">
        <div className="page-wrap roof-build-grid">
          <div className="roof-build-copy">
            <p className="eyebrow">Dachzimmerei / Schritt für Schritt</p>
            <h2>So wird ein Dach<br /><em>neu aufgebaut.</em></h2>
            <ol className="roof-build-steps">
              {STEPS.map((step, i) => (
                <li key={step.title} className={i === active ? "is-active" : i < active ? "is-done" : undefined}>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            <Link href="/leistungen/dachsanierung" className="text-link">Mehr zur Dachsanierung</Link>
          </div>

          <div className="roof-build-stage">
            <svg viewBox="0 0 1000 620" role="img" aria-label="Querschnitt: Dachsanierung von der Demontage bis zur Neueindeckung">
              <defs>
                <pattern id="rb-fibre" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="10" height="10" fill="#c9a874" />
                  <line x1="0" y1="0" x2="0" y2="10" stroke="#b08d58" strokeWidth="3" />
                </pattern>
                <pattern id="rb-soft" width="14" height="14" patternUnits="userSpaceOnUse">
                  <rect width="14" height="14" fill="#d8c08f" />
                  <path d="M0 7 Q3.5 3 7 7 T14 7" fill="none" stroke="#bfa16c" strokeWidth="1.5" />
                </pattern>
                <linearGradient id="rb-tile" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#4a524f" />
                  <stop offset="1" stopColor="#262b29" />
                </linearGradient>
              </defs>

              {/* Hilfslinien wie auf einer Werkzeichnung */}
              <g className="rb-guides">
                <line x1="500" y1="56" x2="500" y2="580" />
                <line x1="80" y1="560" x2="920" y2="560" />
                <text x="512" y="200">First</text>
                <text x="84" y="552">± 0,00</text>
              </g>

              {/* Bestand: Mauerwerk, Decke, Fußpfetten, Kehlbalken */}
              <g className="rb-house">
                <rect x="200" y="432" width="34" height="128" />
                <rect x="766" y="432" width="34" height="128" />
                <rect x="200" y="420" width="600" height="14" />
              </g>
              <g className="rb-wood">
                <rect x="204" y="398" width="26" height="22" />
                <rect x="770" y="398" width="26" height="22" />
                <rect x="372" y="262" width="256" height="14" />
              </g>

              {/* Sparren – beim Prüfen hervorgehoben */}
              <g className={s[1] > 0.04 && s[1] < 0.96 ? "rb-rafter is-check" : "rb-rafter"}>
                <path d={line(RIDGE, EAVE_L)} />
                <path d={line(RIDGE, EAVE_R)} />
              </g>
              {/* geschädigtes Stück wird ausgewechselt */}
              <path d={line(along(EAVE_R, 0.42, 0), along(EAVE_R, 0.66, 0))} className="rb-damaged" style={{ opacity: 1 - clamp(s[1] * 2) }} />
              <path d={line(along(EAVE_R, 0.42, 0), along(EAVE_R, 0.66, 0))} className="rb-new" style={{ opacity: clamp(s[1] * 2 - 1), transform: `translateY(${(1 - clamp(s[1] * 2 - 1)) * -40}px)` }} />

              {/* 3 Dämmung: Innenbeplankung, Zwischensparrendämmung, Aufdopplung, Sanierungsdampfbremse */}
              <Layer offset={-13} to={clamp(s[2] * 3)} className="rb-board" />
              <Layer offset={0} to={clamp(s[2] * 3 - 0.6)} className="rb-soft" />
              <Layer offset={16} to={clamp(s[2] * 3 - 1.2)} className="rb-soft rb-soft-thin" />
              <Layer offset={24} to={clamp(s[2] * 3 - 2)} className="rb-vapour" />

              {/* 4 Gutex-Aufsparrendämmung */}
              <Layer offset={37} to={s[3]} className="rb-insulation" />

              {/* 5 Konter- und Traglattung */}
              <Layer offset={52} to={clamp(s[4] * 2)} className="rb-counter" />
              <Layer offset={60} to={clamp(s[4] * 2 - 1)} className="rb-batten" />

              {/* alte Eindeckung – wird zuerst demontiert */}
              <g className="rb-old" style={{ opacity: 1 - s[0], transform: `translateY(${s[0] * -90}px)` }}>
                <Layer offset={15} className="rb-batten rb-old-batten" />
                {Array.from({ length: tiles }, (_, i) =>
                  [EAVE_L, EAVE_R].map((eave) => {
                    const [x, y] = along(eave, 1 - i / tiles - 0.035, 25);
                    const angle = (Math.atan2(eave[1] - RIDGE[1], eave[0] - RIDGE[0]) * 180) / Math.PI;
                    return <rect key={`${eave[0]}-${i}`} x={-24} y={-8} width={48} height={16} rx={3} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(angle + (i % 3) * 3).toFixed(1)})`} />;
                  }),
                )}
              </g>

              {/* 6 Neueindeckung – von der Traufe zum First */}
              <g className="rb-tiles">
                {Array.from({ length: tiles }, (_, i) => {
                  const t = 1 - i / tiles;
                  const shown = clamp(s[5] * tiles - i);
                  return [EAVE_L, EAVE_R].map((eave) => {
                    const [x, y] = along(eave, t - 0.035, 70);
                    const angle = (Math.atan2(eave[1] - RIDGE[1], eave[0] - RIDGE[0]) * 180) / Math.PI;
                    return (
                      <rect
                        key={`${eave[0]}-${i}`}
                        x={-24}
                        y={-8}
                        width={48}
                        height={16}
                        rx={3}
                        transform={`translate(${x.toFixed(1)} ${(y - (1 - shown) * 30).toFixed(1)}) rotate(${angle.toFixed(1)})`}
                        style={{ opacity: shown }}
                      />
                    );
                  });
                })}
              </g>
              <rect x="482" y="40" width="36" height="20" rx="8" className="rb-ridge" style={{ opacity: clamp(s[5] * 3 - 2) }} />

              {/* Beschriftungen – außen die äußeren Schichten, im Dachraum die inneren */}
              <g className="rb-labels">
                {[
                  { show: s[1] * (1 - clamp(s[2] * 4)), at: along(EAVE_R, 0.54, 0), x: 660, y: 330, anchor: "end", label: "Ausgewechselt" },
                  { show: s[2], at: along(EAVE_L, 0.86, 24), x: 500, y: 318, anchor: "middle", end: [378, 312], label: "Sanierungsdampfbremse" },
                  { show: s[2], at: along(EAVE_L, 0.8, 16), x: 500, y: 348, anchor: "middle", end: [370, 342], label: "Aufdopplung mit Dämmung" },
                  { show: s[2], at: along(EAVE_L, 0.74, 0), x: 500, y: 378, anchor: "middle", end: [400, 372], label: "Sparren mit Dämmung" },
                  { show: s[2], at: along(EAVE_L, 0.68, -13), x: 500, y: 408, anchor: "middle", end: [412, 402], label: "Innenbeplankung" },
                  { show: s[3], at: along(EAVE_L, 0.3, 37), x: 330, y: 120, anchor: "end", label: "Gutex Aufsparrendämmung" },
                  { show: s[4], at: along(EAVE_L, 0.58, 52), x: 220, y: 230, anchor: "end", label: "Konterlattung" },
                  { show: s[4], at: along(EAVE_R, 0.5, 60), x: 760, y: 200, anchor: "start", label: "Traglattung" },
                  { show: s[5], at: along(EAVE_R, 0.2, 70), x: 640, y: 80, anchor: "start", label: "Neue Ziegel" },
                ].map((item) => {
                  const end = item.end || [item.anchor === "end" ? item.x + 8 : item.x - 8, item.y - 5];
                  return (
                    <g key={item.label} style={{ opacity: item.show > 0.6 ? 1 : 0 }}>
                      <path d={`M ${item.at[0].toFixed(1)} ${item.at[1].toFixed(1)} L ${end[0]} ${end[1]}`} />
                      <circle cx={item.at[0].toFixed(1)} cy={item.at[1].toFixed(1)} r="3.5" />
                      <text x={item.x} y={item.y} textAnchor={item.anchor}>{item.label}</text>
                    </g>
                  );
                })}
              </g>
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
