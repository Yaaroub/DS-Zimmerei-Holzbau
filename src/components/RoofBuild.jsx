"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Querschnitt eines Satteldachs, das sich beim Scrollen Schritt für Schritt aufbaut.
const RIDGE = [500, 110];
const EAVE_R = [860, 482];
const EAVE_L = [140, 482];
const STEPS = [
  { title: "Auflager", text: "Die Fußpfetten werden auf dem Mauerwerk verankert – darauf ruht später das ganze Dach." },
  { title: "Sparren richten", text: "Die Sparren werden aufgestellt und am First verbunden. Das ist das Tragwerk des Daches." },
  { title: "Aussteifen", text: "Kehlbalken und Firstpfette machen den Dachstuhl steif und tragfähig." },
  { title: "Dämmen", text: "Ein förderfähiger Aufbau mit Holzweichfaserdämmung hält im Winter warm und im Sommer kühl." },
  { title: "Lattung", text: "Konter- und Traglattung sorgen für Hinterlüftung und tragen die Eindeckung." },
  { title: "Eindecken", text: "Zum Schluss wird das Dach Reihe für Reihe mit Tonziegeln eingedeckt." },
];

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
    <section ref={ref} className="roof-build" aria-label="So entsteht ein Dach">
      <div className="roof-build-sticky">
        <div className="page-wrap roof-build-grid">
          <div className="roof-build-copy">
            <p className="eyebrow">Dachzimmerei / Schritt für Schritt</p>
            <h2>So entsteht<br /><em>ein Dach.</em></h2>
            <ol className="roof-build-steps">
              {STEPS.map((step, i) => (
                <li key={step.title} className={i === active ? "is-active" : i < active ? "is-done" : undefined}>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            <Link href="/leistungen/dachstuehle-gauben" className="text-link">Dachstühle &amp; Gauben</Link>
          </div>

          <div className="roof-build-stage">
            <svg viewBox="0 0 1000 620" role="img" aria-label="Querschnitt: Dachstuhl mit Dämmung, Lattung und Eindeckung">
              <defs>
                <pattern id="rb-fibre" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="10" height="10" fill="#c9a874" />
                  <line x1="0" y1="0" x2="0" y2="10" stroke="#b08d58" strokeWidth="3" />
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
                <text x="512" y="56">First</text>
                <text x="84" y="552">± 0,00</text>
              </g>

              {/* Bestand: Mauerwerk und Decke */}
              <g className="rb-house">
                <rect x="200" y="432" width="34" height="128" />
                <rect x="766" y="432" width="34" height="128" />
                <rect x="200" y="420" width="600" height="14" />
              </g>

              {/* 1 Fußpfetten */}
              <g style={{ opacity: s[0], transform: `translateY(${(1 - s[0]) * -40}px)` }} className="rb-wood">
                <rect x="204" y="398" width="26" height="22" />
                <rect x="770" y="398" width="26" height="22" />
              </g>

              {/* 2 Sparren */}
              <g className="rb-rafter">
                <path d={line(RIDGE, EAVE_L)} pathLength="1" style={{ strokeDashoffset: 1 - s[1] }} />
                <path d={line(RIDGE, EAVE_R)} pathLength="1" style={{ strokeDashoffset: 1 - s[1] }} />
              </g>

              {/* 3 Kehlbalken + Firstpfette */}
              <g className="rb-wood" style={{ opacity: s[2] }}>
                <rect x={355 + (1 - s[2]) * 145} y="262" width={290 * s[2]} height="16" />
                <rect x="489" y={124 - (1 - s[2]) * 30} width="22" height="22" />
              </g>

              {/* 4 Dämmung */}
              <Layer offset={22} to={s[3]} className="rb-insulation" />

              {/* 5 Lattung */}
              <Layer offset={40} to={s[4]} className="rb-counter" />
              <Layer offset={50} to={s[4]} className="rb-batten" />

              {/* 6 Ziegel – von der Traufe zum First */}
              <g className="rb-tiles">
                {Array.from({ length: tiles }, (_, i) => {
                  const t = 1 - i / tiles;
                  const shown = clamp(s[5] * tiles - i);
                  return [EAVE_L, EAVE_R].map((eave) => {
                    const [x, y] = along(eave, t - 0.035, 60);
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

              {/* Firstziegel */}
              <rect x="482" y="76" width="36" height="20" rx="8" className="rb-ridge" style={{ opacity: clamp(s[5] * 3 - 2) }} />

              {/* Beschriftungen mit Hinweislinien, außerhalb des Daches */}
              <g className="rb-labels">
                {[
                  { show: s[0], at: [204, 408], x: 150, y: 400, anchor: "end", label: "Fußpfette" },
                  { show: s[1], at: along(EAVE_L, 0.62, 0), x: 190, y: 322, anchor: "end", label: "Sparren" },
                  { show: s[4], at: along(EAVE_L, 0.32, 45), x: 250, y: 200, anchor: "end", label: "Lattung" },
                  { show: s[5], at: along(EAVE_R, 0.22, 60), x: 760, y: 160, anchor: "start", label: "Tonziegel" },
                  { show: s[2], at: [640, 270], x: 800, y: 262, anchor: "start", label: "Kehlbalken" },
                  { show: s[3], at: along(EAVE_R, 0.7, 22), x: 870, y: 352, anchor: "start", label: "Holzweichfaser" },
                ].map((item) => {
                  const end = item.anchor === "end" ? item.x + 8 : item.x - 8;
                  return (
                    <g key={item.label} style={{ opacity: item.show > 0.6 ? 1 : 0 }}>
                      <path d={`M ${item.at[0].toFixed(1)} ${item.at[1].toFixed(1)} L ${end} ${item.y - 5}`} />
                      <circle cx={item.at[0]} cy={item.at[1]} r="3.5" />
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
