// Linien-Icons für die Leistungen – bewusst im Stil einer Werkzeichnung gehalten.
const ICONS = {
  dachsanierung: (
    <>
      <path d="M4 26 24 9l20 17" />
      <path d="M9 22v17h30V22" />
      <path d="M14 18h20M11 21h26" strokeDasharray="3 3" />
      <path d="M33 11v6" />
    </>
  ),
  "energetische-dachsanierung": (
    <>
      <path d="M4 25 24 8l20 17" />
      <path d="M9 21v18h30V21" />
      <path d="M24 37c-4 0-6-3-6-6 0-5 6-6 6-12 0 6 6 7 6 12 0 3-2 6-6 6Z" />
      <path d="M24 37v-6" />
    </>
  ),
  "dachstuehle-gauben": (
    <>
      <path d="M4 38 24 8l20 30" />
      <path d="M11 28h26" />
      <path d="M24 8v30" strokeDasharray="3 3" />
      <path d="M17 38v-6h8v6" />
      <path d="M15 32l6-5 6 5" />
    </>
  ),
  holzrahmenbau: (
    <>
      <path d="M6 40h36M6 8h36" />
      <path d="M8 8v32M17 8v32M31 8v32M40 8v32" />
      <path d="M20 17h8v10h-8z" />
      <path d="M8 8l9 9M40 8l-9 9" strokeDasharray="2 3" />
    </>
  ),
  holzfassaden: (
    <>
      <path d="M8 6h32v36H8z" />
      <path d="M8 12h32M8 18h32M8 24h11M29 24h11M8 30h11M29 30h11M8 36h32" />
      <path d="M19 21h10v12H19z" />
    </>
  ),
  "carports-terrassen": (
    <>
      <path d="M4 14l40-4M4 18l40-4" />
      <path d="M9 17v24M39 13v28" />
      <path d="M15 34h14l3 4v3H12v-3l3-4Z" />
      <circle cx="16" cy="41" r="1.5" />
      <circle cx="28" cy="41" r="1.5" />
    </>
  ),
  "balkone-aussentreppen": (
    <>
      <path d="M6 42h8v-6h7v-6h7v-6h7v-6h7" />
      <path d="M6 42 34 14" strokeDasharray="2 3" />
      <path d="M28 8h14M28 8v10M42 8v10M35 8v10" />
    </>
  ),
  innenausbau: (
    <>
      <path d="M4 30 24 10l20 20" />
      <path d="M10 24v16h28V24" />
      <path d="M14 40V30h9v10M25 40V27h9v13" />
      <path d="M20 35h1M28 33h1" />
    </>
  ),
  reparaturen: (
    <>
      <path d="M6 20h36v10H6z" />
      <path d="M18 16v18M30 16v18" strokeDasharray="2 3" />
      <path d="M14 22h20v6H14z" />
      <circle cx="16" cy="25" r="1.4" />
      <circle cx="32" cy="25" r="1.4" />
      <path d="M36 6l4 4-6 6-4-4z" />
    </>
  ),
};

export default function ServiceIcon({ slug, className = "service-icon", size = 48 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[slug] || ICONS.dachsanierung}
    </svg>
  );
}
