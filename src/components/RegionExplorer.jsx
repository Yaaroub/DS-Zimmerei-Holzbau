"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "@/components/SmartImage";

// Kartenausschnitt (Breite/Länge) – leicht gestauchte Mercator-Näherung, reicht für diese Größenordnung.
const BOUNDS = { north: 54.42, south: 54.02, west: 9.96, east: 10.68 };
const LAT0 = (BOUNDS.north + BOUNDS.south) / 2;
const KX = Math.cos((LAT0 * Math.PI) / 180);
const VIEW_W = 1000;
const VIEW_H = Math.round(VIEW_W * ((BOUNDS.north - BOUNDS.south) / ((BOUNDS.east - BOUNDS.west) * KX)));

const project = ([lat, lon]) => [
  ((lon - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * VIEW_W,
  ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * VIEW_H,
];

const HOME = { name: "Grebin", coords: [54.1946, 10.4861] };

// Orte mit dokumentierten Projekten
const PROJECT_PLACES = {
  Preetz: [54.2363, 10.2779],
  Molfsee: [54.2706, 10.0636],
  Plön: [54.1622, 10.4214],
  Bosau: [54.0989, 10.4366],
  Stocksee: [54.0853, 10.3206],
};

// Weitere Orte zur Orientierung
const OTHER_PLACES = [
  ["Kiel", [54.3233, 10.1228]],
  ["Eutin", [54.1378, 10.6181]],
  ["Malente", [54.1722, 10.5594]],
  ["Lütjenburg", [54.2958, 10.5911]],
  ["Schönberg", [54.3925, 10.3725]],
];

const LAKE = [[54.168, 10.4], [54.166, 10.44], [54.161, 10.47], [54.15, 10.492], [54.131, 10.494], [54.112, 10.472], [54.101, 10.44], [54.099, 10.4], [54.109, 10.362], [54.127, 10.335], [54.147, 10.33], [54.161, 10.357]];
const SEA = [[54.43, 9.95], [54.43, 10.12], [54.385, 10.16], [54.335, 10.14], [54.36, 10.19], [54.395, 10.25], [54.412, 10.35], [54.408, 10.47], [54.39, 10.58], [54.365, 10.69], [54.43, 10.69]];

function km([lat1, lon1], [lat2, lon2]) {
  const r = (d) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

function smoothPath(points) {
  const p = points.map(project);
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length; i += 1) {
    const [x1, y1] = p[i];
    const [x2, y2] = p[(i + 1) % p.length];
    d += ` Q ${x1} ${y1} ${(x1 + x2) / 2} ${(y1 + y2) / 2}`;
  }
  return `${d} Z`;
}

const pct = ([x, y]) => ({ left: `${(x / VIEW_W) * 100}%`, top: `${(y / VIEW_H) * 100}%` });

export default function RegionExplorer({ projects }) {
  const ref = useRef(null);
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(null);

  const places = useMemo(
    () =>
      Object.entries(PROJECT_PLACES)
        .map(([name, coords]) => ({
          name,
          coords,
          xy: project(coords),
          distance: Math.round(km(HOME.coords, coords)),
          items: projects.filter((item) => item.location === name),
        }))
        .filter((place) => place.items.length),
    [projects],
  );

  const home = project(HOME.coords);
  const current = places.find((place) => place.name === active);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={live ? "region-explorer is-live" : "region-explorer"}>
      <div className="region-map" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true" className="region-map-svg">
          <defs>
            <pattern id="region-grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="1" />
            </pattern>
            <radialGradient id="region-glow">
              <stop offset="0%" stopColor="#bbd873" stopOpacity=".28" />
              <stop offset="100%" stopColor="#bbd873" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={VIEW_W} height={VIEW_H} fill="url(#region-grid)" />
          <path d={smoothPath(SEA)} className="region-sea" />
          <path d={smoothPath(LAKE)} className="region-lake" />
          <text x={project([54.398, 10.47])[0]} y={project([54.398, 10.47])[1]} className="region-water-label">Ostsee</text>
          <text x={project([54.133, 10.41])[0]} y={project([54.133, 10.41])[1]} className="region-water-label region-water-label-small">Großer Plöner See</text>

          <circle cx={home[0]} cy={home[1]} r="230" fill="url(#region-glow)" />
          {[80, 170, 270].map((r, i) => (
            <circle key={r} cx={home[0]} cy={home[1]} r={r} className="region-ring" style={{ "--d": `${i * 0.25}s` }} />
          ))}

          {places.map((place, i) => {
            const [x, y] = place.xy;
            const cx = (home[0] + x) / 2 + (y - home[1]) * 0.18;
            const cy = (home[1] + y) / 2 - (x - home[0]) * 0.18;
            return (
              <path
                key={place.name}
                d={`M ${home[0]} ${home[1]} Q ${cx} ${cy} ${x} ${y}`}
                pathLength="1"
                className={place.name === active ? "region-route is-active" : "region-route"}
                style={{ "--d": `${0.6 + i * 0.18}s` }}
              />
            );
          })}
        </svg>

        {OTHER_PLACES.map(([name, coords]) => (
          <span key={name} className="region-town" style={pct(project(coords))}>
            {name}
          </span>
        ))}

        <button
          type="button"
          className={active === null ? "region-home is-active" : "region-home"}
          style={pct(home)}
          onClick={() => setActive(null)}
          aria-pressed={active === null}
        >
          <span className="region-home-dot" aria-hidden="true" />
          <span className="region-pin-label">Grebin<span className="region-home-extra"> · Betrieb</span></span>
        </button>

        {places.map((place, i) => (
          <button
            key={place.name}
            type="button"
            className={place.name === active ? "region-pin is-active" : "region-pin"}
            style={{ ...pct(place.xy), "--d": `${0.9 + i * 0.18}s` }}
            onClick={() => setActive(place.name)}
            aria-pressed={place.name === active}
            aria-label={`${place.name}: ${place.items.length} ${place.items.length === 1 ? "Projekt" : "Projekte"} anzeigen`}
          >
            <span className="region-pin-dot" aria-hidden="true">{place.items.length}</span>
            <span className="region-pin-label">{place.name}</span>
          </button>
        ))}

        <p className="region-map-hint" aria-hidden="true">Auf einen Ort klicken</p>
      </div>

      <aside className="region-panel" aria-live="polite">
        {current ? (
          <div key={current.name} className="region-panel-inner">
            <p className="eyebrow">ca. {current.distance} km von Grebin</p>
            <h3>{current.name}</h3>
            <p className="region-panel-count">
              {current.items.length} {current.items.length === 1 ? "Projekt" : "Projekte"} vor Ort
            </p>
            <div className="region-panel-list">
              {current.items.map((item) => (
                <Link key={item.slug} href={`/projekte/${item.slug}`} className="region-preview">
                  <div className="region-preview-image">
                    <Image src={item.cover.src} alt={item.cover.alt} fill sizes="(max-width: 900px) 100vw, 420px" />
                  </div>
                  <div className="region-preview-copy">
                    <h4>{item.title}</h4>
                    {item.scope?.length ? (
                      <ul>
                        {item.scope.slice(0, 3).map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    ) : null}
                    <span className="region-preview-link">Projekt ansehen →</span>
                  </div>
                </Link>
              ))}
            </div>
            <button type="button" className="region-back" onClick={() => setActive(null)}>
              ← Zurück nach Grebin
            </button>
          </div>
        ) : (
          <div key="home" className="region-panel-inner">
            <p className="eyebrow">Unser Standort</p>
            <h3>Grebin bei Plön</h3>
            <p>
              Von hier aus fahren wir zu unseren Baustellen. Die markierten Orte zeigen, wo wir bereits gearbeitet haben –
              klicken Sie auf einen Ort, um die Projekte dort zu sehen.
            </p>
            <div className="region-quick">
              {places.map((place) => (
                <button key={place.name} type="button" onClick={() => setActive(place.name)}>
                  <strong>{place.name}</strong>
                  <span>{place.distance} km · {place.items.length} {place.items.length === 1 ? "Projekt" : "Projekte"}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
