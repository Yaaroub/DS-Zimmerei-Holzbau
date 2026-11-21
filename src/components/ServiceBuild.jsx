"use client";

import BuildScene, { Labels, clamp, draw, drop, growX, growY, slide, stagger } from "@/components/BuildScene";

const range = (n) => Array.from({ length: n }, (_, i) => i);

/* ---------- Dachaufbau im Schnitt längs zum Sparren (Dachsanierung & energetische Sanierung) ----------
   Schichten von innen nach außen wie in Dennis' Skizze:
   Innenbeplankung · Sparren mit Dämmung · Aufdopplung mit Dämmung · Sanierungsdampfbremse ·
   Gutex-Aufsparrendämmung · Konterlattung · Traglattung · Ziegel
   Der Schnitt verläuft entlang des Sparrens: Sparren, Aufdopplung und Konterlattung liegen
   parallel dazu und erscheinen als durchgehende Hölzer von links nach rechts. Nur die Traglattung
   liegt quer und ist deshalb im Querschnitt (Quadrate) zu sehen. Die Dämmung zwischen den Sparren
   liegt in diesem Schnitt dahinter – deshalb steht sie als Beschriftung direkt auf dem Holz. */
const ROT = -12;
const C = [500, 330];
const X0 = 140;
const X1 = 820;
export const rot = ([x, y]) => {
  const a = (ROT * Math.PI) / 180;
  return [C[0] + (x - C[0]) * Math.cos(a) - (y - C[1]) * Math.sin(a), C[1] + (x - C[0]) * Math.sin(a) + (y - C[1]) * Math.cos(a)];
};
const at = (x, y) => rot([x, y]).map((v) => Math.round(v));

export const ROOF_STEPS = [
  { title: "Demontage", text: "Die alten Ziegel und die alte Lattung werden abgenommen." },
  { title: "Tragwerk prüfen", text: "Jeder Sparren wird geprüft. Wo nötig, wird verstärkt oder ausgewechselt." },
  { title: "Dämmung", text: "Der Sparrenquerschnitt wird gedämmt, ggf. mit zusätzlicher Aufdopplung. Die Sanierungsdampfbremse bildet den luftdichten Abschluss und wird mit den Außenwänden verklebt." },
  { title: "Aufsparrendämmung", text: "Erhöht den Dämmquerschnitt, minimiert die Wärmebrücken über die Sparren und bildet gleichzeitig ein regensicheres Unterdach." },
  { title: "Konter- und Traglattung", text: "Die Konterlattung schafft die Hinterlüftung, die Traglattung trägt die neuen Ziegel." },
  { title: "Neueindeckung", text: "Zum Schluss wird das Dach neu eingedeckt." },
];

// Holzmaserung in Faserrichtung (längs), leicht gewellt
function Grain({ y0, y1, lines = 3 }) {
  return range(lines).map((i) => {
    const y = y0 + ((i + 1) * (y1 - y0)) / (lines + 1);
    return <path key={i} d={`M${X0 + 8} ${y} C ${X0 + 180} ${y - 4}, ${X0 + 360} ${y + 5}, ${X1 - 8} ${y - 2}`} className="bs-grain" />;
  });
}

function RoofStack({ s, heat = false }) {
  const leak = heat ? clamp(1 - 0.5 * s[2] - 0.4 * s[3] - 0.1 * s[5]) : 0;
  const midX = (X0 + X1) / 2;
  return (
    <>
      <g transform={`rotate(${ROT} ${C[0]} ${C[1]})`}>
        {/* Innenbeplankung */}
        <rect x={X0} y="464" width={X1 - X0} height="10" className="bs-panel" style={growX(s[2])} />

        {/* Sparren (Bestand) – längs geschnitten: ein durchgehendes, breites Holz; beim Prüfen hervorgehoben */}
        <g>
          <rect x={X0} y="330" width={X1 - X0} height="134" className={s[1] > 0.05 && s[1] < 0.95 ? "bs-wood is-check" : "bs-wood"} />
          <Grain y0={330} y1={464} lines={4} />
          <g style={{ opacity: clamp(s[2] * 2) }}>
            <text x={midX} y="392" textAnchor="middle" className="bs-inlabel">SPARREN</text>
            <text x={midX} y="414" textAnchor="middle" className="bs-inlabel-sub">dazwischen Zwischensparrendämmung</text>
          </g>
        </g>

        {/* Aufdopplung mit Dämmung – ebenfalls längs zum Sparren */}
        <g style={drop(s[2], -40)}>
          <rect x={X0} y="296" width={X1 - X0} height="34" className="bs-wood-light" />
          <Grain y0={296} y1={330} lines={1} />
          <text x={midX} y="319" textAnchor="middle" className="bs-inlabel bs-inlabel-small">AUFDOPPLUNG · dazwischen Dämmung</text>
        </g>

        {/* Sanierungsdampfbremse */}
        <path d={`M${X0 - 10} 292 H${X1 + 10}`} pathLength="1" className="bs-vapour" style={draw(s[2])} />

        {/* Gutex Aufsparrendämmung – Platten */}
        {range(5).map((i) => (
          <rect key={i} x={X0 + i * 136} y="236" width="136" height="52" fill="url(#bs-fibre)" stroke="#8c6a3f" strokeWidth="1" style={drop(stagger(s[3], i, 5), -70)} />
        ))}

        {/* Konterlattung – liegt auf dem Sparren und läuft mit ihm von links nach rechts */}
        <g style={drop(clamp(s[4] * 2), -40)}>
          <rect x={X0} y="208" width={X1 - X0} height="26" className="bs-wood" />
          <Grain y0={208} y1={234} lines={1} />
        </g>

        {/* Traglattung – quer zum Sparren, daher im Schnitt als Quadrate */}
        {range(14).map((i) => (
          <rect key={i} x={146 + i * 49} y="186" width="20" height="20" className="bs-wood-dark" style={drop(stagger(clamp(s[4] * 2 - 1), i, 14), -30)} />
        ))}

        {/* neue Ziegel */}
        {range(6).map((i) => (
          <rect key={i} x={128 + i * 116} y="160" width="134" height="22" rx="4" fill="url(#bs-tile)" stroke="rgba(255,255,255,.2)" transform={`rotate(5 ${128 + i * 116} 160)`} style={drop(stagger(s[5], i, 6), -50)} />
        ))}

        {/* alte Eindeckung, die demontiert wird */}
        <g className="bs-old" style={{ opacity: 1 - s[0], transform: `translateY(${s[0] * -140}px)` }}>
          {range(14).map((i) => <rect key={i} x={146 + i * 49} y="310" width="18" height="18" />)}
          {range(6).map((i) => <rect key={i} x={128 + i * 116} y="284" width="134" height="20" rx="3" transform={`rotate(${4 + (i % 3)} ${128 + i * 116} 284)`} />)}
        </g>

        {/* Wärmeverlust (nur energetische Sanierung) */}
        {heat && [240, 380, 520, 660].map((x) => (
          <path key={x} d={`M${x} 540 V${540 - 440 * leak - 20}`} className="bs-heat" markerEnd="url(#bs-arrow)" style={{ opacity: 0.25 + leak * 0.75 }} />
        ))}
      </g>
      <Labels s={s} items={[
        { step: 2, at: at(600, 469), x: 690, y: 590, label: "Innenbeplankung" },
        { step: 2, at: at(740, 292), x: 985, y: 480, anchor: "end", label: "Sanierungsdampfbremse" },
        { step: 3, at: at(300, 262), x: 40, y: 160, label: "Gutex Aufsparrendämmung" },
        { step: 4, at: at(456, 221), x: 380, y: 70, anchor: "end", label: "Konterlattung" },
        { step: 4, at: at(640, 196), x: 600, y: 60, label: "Traglattung" },
        { step: 5, at: at(790, 172), x: 860, y: 110, label: "Ziegel" },
      ]} />
    </>
  );
}

/* ---------- Szenen je Leistung ---------- */
const SCENES = {
  dachsanierung: {
    title: "So läuft eine",
    em: "Dachsanierung ab.",
    link: { href: "/projekte/dachsanierung-preetz", label: "Beispiel: Dachsanierung in Preetz" },
    steps: ROOF_STEPS,
    render: (s) => <RoofStack s={s} heat />,
  },
  "dachstuehle-gauben": {
    title: "So entsteht",
    em: "eine Gaube.",
    link: { href: "/projekte/dachsanierung-gauben-molfsee", label: "Beispiel: Gauben in Molfsee" },
    steps: [
      { title: "Dach öffnen", text: "Die Dachfläche wird an der richtigen Stelle geöffnet, die Sparren werden ausgewechselt." },
      { title: "Tragkonstruktion", text: "Ständer, Rähm und Wechsel der Gaube werden gestellt – das Gerüst für Wände und Fenster." },
      { title: "Gaubendach", text: "Das Dach der Gaube wird gerichtet und eingedeckt bzw. abgedichtet." },
      { title: "Anschlüsse an Eindeckung", text: "Bleche und Ziegel schließen die Gaube dicht an die vorhandene Dachfläche an." },
      { title: "Verkleidung", text: "Die Gaube wird verkleidet, z. B. als Boden-Deckel-Schalung – das Fenster sitzt fertig in der Front." },
    ],
    render: (s) => (
      <>
        <rect x="160" y="400" width="680" height="170" fill="url(#bs-brick)" stroke="rgba(255,255,255,.2)" />
        <rect x="120" y="140" width="760" height="260" fill="url(#bs-roof)" />
        <path d="M120 140 H880" className="bs-ridge-line" />
        {/* Öffnung */}
        <rect x="370" y="200" width="260" height="200" className="bs-cut" pathLength="1" style={draw(s[0])} />
        <rect x="370" y="200" width="260" height="200" className="bs-opening" style={{ opacity: clamp(s[0] * 2 - 1) }} />
        {/* Tragkonstruktion: Ständer + Rähm */}
        {[372, 430, 490, 550, 610].map((x, i) => (
          <rect key={x} x={x} y="232" width="18" height="168" className="bs-wood" style={growY(stagger(clamp(s[1] * 1.4), i, 5))} />
        ))}
        <rect x="364" y="222" width="272" height="14" className="bs-wood-dark" style={growX(clamp(s[1] * 3 - 2), "center")} />
        {/* Gaubendach: richten, dann eindecken bzw. abdichten */}
        <polygon points="350,236 650,236 640,206 360,206" className="bs-wood" style={drop(clamp(s[2] * 2), -60)} />
        <polygon points="356,206 644,206 630,176 370,176" fill="url(#bs-roof)" stroke="rgba(255,255,255,.25)" style={drop(clamp(s[2] * 2 - 1), -40)} />
        {/* Anschlüsse an die Eindeckung */}
        <g style={{ opacity: s[3] }}>
          <path d="M362 236 V400 M638 236 V400" className="bs-flash" pathLength="1" style={draw(s[3])} />
          <rect x="360" y="398" width="280" height="10" className="bs-metal-fill" style={growX(s[3], "center")} />
          {range(4).map((i) => (
            <rect key={i} x={i < 2 ? 300 + i * 26 : 646 + (i - 2) * 26} y="250" width="24" height="150" fill="url(#bs-roof)" stroke="rgba(255,255,255,.18)" style={drop(stagger(s[3], i, 4), -30)} />
          ))}
        </g>
        {/* Verkleidung + Fenster */}
        <g style={{ opacity: clamp(s[4] * 2), transform: `scale(${0.85 + 0.15 * clamp(s[4] * 2)})`, transformOrigin: "500px 320px" }}>
          <rect x="415" y="258" width="170" height="122" className="bs-frame" />
          <rect x="425" y="268" width="150" height="102" className="bs-glass" />
          <path d="M500 268 V370" className="bs-frame-line" />
        </g>
        {range(10).map((i) => {
          const x = i < 3 ? 372 + i * 14 : i < 6 ? 586 + (i - 3) * 14 : 415 + (i - 6) * 44;
          const y = i < 6 ? 236 : 380;
          const h = i < 6 ? 164 : 20;
          const w = i < 6 ? 10 : 40;
          return <rect key={i} x={x} y={y} width={w} height={h} className="bs-larch" style={growY(stagger(s[4], i, 10), "top")} />;
        })}
        <Labels s={s} items={[
          { step: 1, at: [440, 330], x: 230, y: 300, anchor: "end", label: "Ständer" },
          { step: 1, at: [400, 229], x: 230, y: 200, anchor: "end", label: "Rähm" },
          { step: 2, at: [600, 192], x: 760, y: 110, label: "Gaubendach" },
          { step: 3, at: [500, 403], x: 760, y: 470, label: "Anschlussblech" },
          { step: 4, at: [592, 300], x: 760, y: 300, label: "Boden-Deckel-Schalung" },
        ]} />
      </>
    ),
  },
  holzrahmenbau: {
    title: "So entsteht eine Wand",
    em: "in Holzrahmenbauweise.",
    link: { href: "/projekte/holzbau-neubau", label: "Beispiel: Neubau in Bosau" },
    steps: [
      { title: "Schwelle", text: "Die Schwelle wird auf der Bodenplatte ausgerichtet und verankert." },
      { title: "Ständer", text: "Im festen Raster werden die Ständer gestellt, Öffnungen werden ausgespart." },
      { title: "Rähm & Sturz", text: "Rähm und Fenstersturz schließen den Rahmen und tragen die Lasten ab." },
      { title: "Dämmung", text: "Die Gefache zwischen den Ständern werden vollständig gedämmt." },
      { title: "Beplankung", text: "Holzfaser- bzw. Holzwerkstoffplatten steifen die Wand aus und schließen die Dämmebene." },
      { title: "Hinterlüftungsebene", text: "Eine senkrechte Lattung schafft den Luftspalt – Feuchtigkeit kann hinter der Fassade abtrocknen." },
      { title: "Vorgehängte Fassade", text: "Zum Schluss wird die Fassade vorgehängt, z. B. kanadische Lärche mit Nut und Feder." },
    ],
    render: (s) => {
      const studs = range(12).map((i) => 150 + i * 62);
      const win = [430, 570, 250, 410];
      return (
        <>
          <path d="M80 560 H920" className="bs-ground" />
          <rect x="150" y="520" width="700" height="20" className="bs-wood" style={growX(s[0])} />
          {studs.map((x, i) => {
            const inWindow = x + 16 > win[0] && x < win[1];
            const v = stagger(s[1], i, 12);
            return inWindow ? (
              <g key={x}>
                <rect x={x} y="140" width="16" height="110" className="bs-wood" style={growY(v, "top")} />
                <rect x={x} y="410" width="16" height="110" className="bs-wood" style={growY(v)} />
              </g>
            ) : (
              <rect key={x} x={x} y="140" width="16" height="380" className="bs-wood" style={growY(v)} />
            );
          })}
          <rect x="834" y="140" width="16" height="380" className="bs-wood" style={growY(s[1])} />
          <rect x="150" y="120" width="700" height="20" className="bs-wood" style={growX(s[2])} />
          <rect x="420" y="250" width="160" height="20" className="bs-wood-dark" style={growX(s[2], "center")} />
          <rect x="420" y="400" width="160" height="12" className="bs-wood-dark" style={growX(s[2], "center")} />
          {studs.map((x, i) => {
            if (x >= 834) return null;
            const inWindow = x + 62 > win[0] && x < win[1];
            const v = stagger(s[3], i, 11);
            return inWindow ? (
              <g key={x} style={{ opacity: v }}>
                <rect x={x + 16} y="140" width="46" height="110" fill="url(#bs-soft)" />
                <rect x={x + 16} y="412" width="46" height="108" fill="url(#bs-soft)" />
              </g>
            ) : (
              <rect key={x} x={x + 16} y="140" width="46" height="380" fill="url(#bs-soft)" style={{ opacity: v }} />
            );
          })}
          {range(3).map((i) => (
            <path key={i} d={`M${150 + i * 233.3} 120 h233.3 v420 h-233.3 z ${i === 1 ? "M430 250 h140 v160 h-140 z" : ""}`} fill="url(#bs-osb)" fillRule="evenodd" fillOpacity=".92" stroke="#8c6a3f" style={slide(stagger(s[4], i, 3), 120)} />
          ))}
          {[150, 260, 400, 580, 720, 834].map((x, i) => (
            <rect key={x} x={x} y="120" width="16" height="420" className="bs-wood-dark" style={growY(stagger(s[5], i, 6), "top")} />
          ))}
          {[205, 330, 650, 777].map((x) => (
            <path key={x} d={`M${x} 520 V160`} className="bs-vent" markerEnd="url(#bs-vent-arrow)" style={{ opacity: s[5] * (1 - s[6]) }} />
          ))}
          {range(18).map((i) => {
            const y = 516 - i * 22;
            const v = stagger(s[6], i, 18);
            const cut = y > 240 && y < 412;
            return cut ? (
              <g key={i} style={growX(v)}>
                <rect x="150" y={y} width="280" height="20" className="bs-larch" />
                <rect x="570" y={y} width="280" height="20" className="bs-larch" />
              </g>
            ) : (
              <rect key={i} x="150" y={y} width="700" height="20" className="bs-larch" style={growX(v)} />
            );
          })}
          <rect x="430" y="250" width="140" height="160" className="bs-glass" style={{ opacity: s[6] }} />
          <Labels s={s} items={[
            { step: 0, at: [200, 530], x: 120, y: 600, anchor: "end", label: "Schwelle" },
            { step: 1, at: [282, 330], x: 110, y: 330, anchor: "end", label: "Ständer" },
            { step: 2, at: [500, 260], x: 500, y: 90, label: "Sturz" },
            { step: 3, at: [740, 330], x: 890, y: 330, label: "Dämmung" },
            { step: 4, at: [300, 180], x: 110, y: 180, anchor: "end", label: "Beplankung" },
            { step: 5, at: [728, 470], x: 890, y: 470, label: "Hinterlüftung" },
          ]} />
        </>
      );
    },
  },
  holzfassaden: {
    title: "So entsteht",
    em: "eine Holzfassade.",
    link: { href: "/projekte/fassadensanierung-ploen", label: "Beispiel: Fassade in Plön" },
    steps: [
      { title: "Rückbau", text: "Die alte Fassade wird abgenommen und fachgerecht entsorgt." },
      { title: "Ständerwerk mit Dämmung", text: "Wie bei der Holzrahmenwand: Ein Ständerwerk wird vor die Außenwand gestellt und die Gefache werden gedämmt." },
      { title: "Dämmung", text: "Holzfaserdämmplatten schließen das Ständerwerk – eine durchgehende, diffusionsoffene Dämmebene ohne Wärmebrücken." },
      { title: "Hinterlüftung", text: "Eine senkrechte Lattung schafft den Luftspalt hinter dem Holz." },
      { title: "Verkleidung", text: "Die Profile werden Reihe für Reihe montiert – z. B. als Rhombusleiste." },
      { title: "Fenster & Abschlüsse", text: "Laibungen, Fensterbänke und Abschlüsse machen die Fassade dicht und sauber." },
    ],
    render: (s) => (
      <>
        <path d="M60 560 H940" className="bs-ground" />
        <rect x="120" y="100" width="760" height="460" fill="url(#bs-brick)" stroke="rgba(255,255,255,.2)" />
        <g className="bs-old" style={{ opacity: 1 - s[0], transform: `translateX(${s[0] * 140}px)` }}>
          <rect x="120" y="100" width="760" height="460" />
          <path d="M300 160 l40 60 l-20 40 M640 380 l-30 50 l30 30" className="bs-crack" />
        </g>
        {range(10).map((i) => (
          <rect key={i} x={160 + i * 78} y="100" width="16" height="460" className="bs-wood" style={growY(stagger(clamp(s[1] * 2), i, 10))} />
        ))}
        {range(9).map((i) => (
          <rect key={i} x={176 + i * 78} y="100" width="62" height="460" fill="url(#bs-soft)" style={{ opacity: stagger(clamp(s[1] * 2 - 1), i, 9) }} />
        ))}
        {range(4).map((i) => (
          <rect key={i} x={250 + i * 157.5} y="100" width="157.5" height="460" fill="url(#bs-fibre)" stroke="#8c6a3f" style={slide(stagger(s[2], i, 4), 100)} />
        ))}
        {range(8).map((i) => (
          <rect key={i} x={420 + i * 60} y="100" width="22" height="460" className="bs-wood" style={growY(stagger(s[3], i, 8), "top")} />
        ))}
        {range(16).map((i) => {
          const y = 532 - i * 28.5;
          const v = stagger(s[4], i, 16);
          const cut = y > 210 && y < 380;
          return cut ? (
            <g key={i} style={growX(v)}>
              <polygon points={`600,${y + 22} 650,${y + 22} 658,${y} 608,${y}`} className="bs-dark-wood" />
              <polygon points={`800,${y + 22} 880,${y + 22} 880,${y} 808,${y}`} className="bs-dark-wood" />
            </g>
          ) : (
            <polygon key={i} points={`600,${y + 22} 880,${y + 22} 880,${y} 608,${y}`} className="bs-dark-wood" style={growX(v)} />
          );
        })}
        <g style={{ opacity: s[5] }}>
          <rect x="650" y="220" width="150" height="160" className="bs-frame" />
          <rect x="660" y="230" width="130" height="140" className="bs-glass" />
          <rect x="640" y="380" width="170" height="10" className="bs-metal-fill" />
        </g>
        <Labels s={s} items={[
          { step: 1, at: [200, 470], x: 130, y: 605, label: "Ständerwerk + Dämmung" },
          { step: 2, at: [330, 330], x: 300, y: 70, anchor: "end", label: "Holzfaserdämmung" },
          { step: 3, at: [491, 300], x: 540, y: 70, label: "Hinterlüftung" },
          { step: 4, at: [720, 470], x: 560, y: 605, anchor: "end", label: "Rhombusleiste" },
          { step: 5, at: [725, 385], x: 920, y: 400, label: "Fensterbank" },
        ]} />
      </>
    ),
  },
  "carports-terrassen": {
    title: "So entsteht",
    em: "ein Carport.",
    link: { href: "/projekte/carport-geraeteschuppen", label: "Beispiel: Carport in Preetz" },
    steps: [
      { title: "Fundamente", text: "Punktfundamente tragen die Pfosten und halten sie vom Boden fern." },
      { title: "Pfosten", text: "Die Pfosten werden ausgerichtet und mit Pfostenträgern befestigt." },
      { title: "Pfetten", text: "Die Pfetten verbinden die Pfosten und tragen das Dach." },
      { title: "Sparren", text: "Die Sparren werden mit leichtem Gefälle für den Wasserablauf aufgelegt." },
      { title: "Dach & Abdichtung", text: "Schalung, EPDM-Abdichtung und Blende schließen das Flachdach." },
      { title: "Geräteschuppen", text: "Ein Teil wird geschlossen und z. B. mit Faserzementpaneelen bekleidet." },
    ],
    render: (s) => (
      <>
        <path d="M60 560 H940" className="bs-ground" />
        {[180, 500, 800].map((x, i) => (
          <rect key={x} x={x - 20} y="560" width="62" height="40" className="bs-concrete" style={growY(stagger(s[0], i, 3), "top")} />
        ))}
        {[180, 500, 800].map((x, i) => (
          <rect key={x} x={x} y="290" width="22" height="270" className="bs-wood" style={growY(stagger(s[1], i, 3))} />
        ))}
        <polygon points="150,270 852,262 852,290 150,298" className="bs-wood" style={growX(s[2])} />
        {range(13).map((i) => (
          <rect key={i} x={150 + i * 54} y={246 - i * 0.6} width="18" height="24" className="bs-wood-dark" style={drop(stagger(s[3], i, 13), -30)} />
        ))}
        <g style={{ opacity: s[4] }}>
          <polygon points="140,246 862,236 862,246 140,256" className="bs-panel" />
          <path d="M138 244 L864 234" pathLength="1" className="bs-epdm" style={draw(s[4])} />
          <polygon points="136,240 866,230 866,262 136,272" className="bs-fascia" />
        </g>
        {range(9).map((i) => (
          <rect key={i} x="522" y={530 - i * 28} width="278" height="26" className="bs-cement" style={growX(stagger(s[5], i, 9))} />
        ))}
        <rect x="600" y="380" width="90" height="180" className="bs-door" style={{ opacity: s[5] }} />
        <Labels s={s} items={[
          { step: 0, at: [190, 580], x: 120, y: 610, anchor: "end", label: "Fundament" },
          { step: 2, at: [330, 282], x: 330, y: 180, label: "Pfette" },
          { step: 4, at: [700, 238], x: 760, y: 170, label: "EPDM" },
          { step: 5, at: [760, 470], x: 900, y: 470, label: "Faserzement" },
        ]} />
      </>
    ),
  },
  "balkone-aussentreppen": {
    title: "So entsteht",
    em: "eine Außentreppe.",
    link: { href: "/projekte/aussentreppe-balkon-douglasie", label: "Beispiel: Treppe in Plön" },
    steps: [
      { title: "Tragwerk", text: "Balken und Stützen des Balkons werden ertüchtigt oder neu gebaut." },
      { title: "Abdichtung", text: "Eine neue Abdichtung schützt die Konstruktion dauerhaft vor Wasser." },
      { title: "Treppenwangen", text: "Die Wangen aus Douglasie geben Steigung und Laufrichtung vor." },
      { title: "Stufen", text: "Stufe für Stufe wird eingesetzt und verschraubt." },
      { title: "Belag", text: "Der Balkon bekommt einen neuen Terrassenbelag aus Holz." },
      { title: "Geländer", text: "Pfosten, Füllung und Handlauf machen Treppe und Balkon sicher." },
    ],
    render: (s) => {
      const steps = 11;
      return (
        <>
          <path d="M60 560 H940" className="bs-ground" />
          <rect x="900" y="80" width="60" height="480" fill="url(#bs-brick)" stroke="rgba(255,255,255,.2)" />
          <rect x="620" y="232" width="280" height="30" className="bs-wood" style={growX(s[0], "right")} />
          {[640, 870].map((x) => <rect key={x} x={x} y="262" width="22" height="298" className="bs-wood" style={growY(s[0])} />)}
          <path d="M620 228 H900" pathLength="1" className="bs-membrane" style={draw(s[1])} />
          <path d="M150 560 L630 252" pathLength="1" className="bs-stringer" style={draw(s[2])} />
          {range(steps).map((i) => {
            const t = (i + 1) / (steps + 1);
            const x = 150 + 480 * t;
            const y = 560 - 308 * t;
            return <rect key={i} x={x - 26} y={y - 22} width="52" height="10" className="bs-wood-dark" style={drop(stagger(s[3], i, steps), -40)} />;
          })}
          {range(10).map((i) => (
            <rect key={i} x={624 + i * 27.5} y="210" width="24" height="14" className="bs-wood-dark" style={drop(stagger(s[4], i, 10), -30)} />
          ))}
          <g style={{ opacity: s[5] }}>
            {range(5).map((i) => {
              const t = (i * 2 + 1) / 11;
              return <path key={i} d={`M${150 + 480 * t} ${560 - 308 * t - 20} v-110`} className="bs-post" />;
            })}
            {[640, 720, 800, 880].map((x) => <path key={x} d={`M${x} 210 v-110`} className="bs-post" />)}
            <path d="M190 405 L630 122 H895" pathLength="1" className="bs-rail" style={draw(s[5])} />
          </g>
          <Labels s={s} items={[
            { step: 1, at: [760, 228], x: 760, y: 320, label: "Abdichtung" },
            { step: 2, at: [300, 464], x: 250, y: 600, anchor: "end", label: "Wange" },
            { step: 4, at: [740, 212], x: 760, y: 60, label: "Belag" },
            { step: 5, at: [420, 255], x: 300, y: 170, anchor: "end", label: "Handlauf" },
          ]} />
        </>
      );
    },
  },
  innenausbau: {
    title: "So wird ein Dachgeschoss",
    em: "ausgebaut.",
    link: { href: "/projekte/energetische-dachsanierung-molfsee", label: "Beispiel: Dachausbau Molfsee" },
    steps: [
      { title: "Dämmung", text: "Zwischen den Sparren wird gedämmt – die Grundlage für ein warmes Dachgeschoss." },
      { title: "Dampfbremse", text: "Luftdicht verklebt schützt sie die Dämmung vor Feuchtigkeit aus dem Raum." },
      { title: "Unterkonstruktion", text: "Eine Lattung schafft Platz für Leitungen und eine ebene Fläche." },
      { title: "Beplankung", text: "Platten an Dachschrägen, Kniestock und Decke bilden die neuen Wände." },
      { title: "Boden", text: "Ein neuer Holzboden macht den Raum fertig." },
      { title: "Einbauten", text: "Passgenaue Einbauschränke nutzen den Platz unter der Schräge." },
    ],
    render: (s) => {
      const R = [500, 110];
      const L = [140, 500];
      const Rr = [860, 500];
      const pt = (eave, t, off) => {
        const dx = eave[0] - R[0];
        const dy = eave[1] - R[1];
        const len = Math.hypot(dx, dy);
        const side = dx > 0 ? -1 : 1;
        return [R[0] + dx * t + side * (dy / len) * off, R[1] + dy * t + (Math.abs(dx) / len) * off];
      };
      const seg = (off, t0, t1) => [L, Rr].map((e) => {
        const a = pt(e, t0, off);
        const b = pt(e, t1, off);
        return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
      }).join(" ");
      return (
        <>
          <path d="M120 540 H880" className="bs-ground" />
          <path d={seg(0, 0, 1)} className="bs-rafter-line" />
          <path d={seg(20, 0.05, 0.78)} pathLength="1" className="bs-insul-line" style={draw(s[0])} />
          <path d={seg(36, 0.06, 0.78)} pathLength="1" className="bs-membrane" style={draw(s[1])} />
          <path d={seg(43, 0.07, 0.78)} className="bs-batten-line" style={{ opacity: s[2] }} />
          <g style={{ opacity: s[3] }}>
            <path d={seg(52, 0.08, 0.78)} className="bs-board-line" />
            <rect x="222" y="410" width="10" height="130" className="bs-panel" />
            <rect x="768" y="410" width="10" height="130" className="bs-panel" />
            <rect x="310" y="250" width="380" height="12" className="bs-panel" />
          </g>
          {range(12).map((i) => (
            <rect key={i} x={232 + i * 44.7} y="528" width="42" height="12" className="bs-larch" style={drop(stagger(s[4], i, 12), -20)} />
          ))}
          <g style={slide(s[5], -60)}>
            <polygon points="234,440 300,440 300,528 234,528" className="bs-cabinet" />
            <polygon points="300,384 380,384 380,528 300,528" className="bs-cabinet" />
            <path d="M267 470 v20 M340 440 v30" className="bs-handle" />
          </g>
          <Labels s={s} items={[
            { step: 0, at: [340, 300], x: 200, y: 230, anchor: "end", label: "Dämmung" },
            { step: 1, at: [655, 290], x: 800, y: 230, label: "Dampfbremse" },
            { step: 3, at: [690, 256], x: 800, y: 300, label: "Beplankung" },
            { step: 5, at: [340, 420], x: 120, y: 380, anchor: "end", label: "Einbauschrank" },
          ]} />
        </>
      );
    },
  },
  reparaturen: {
    title: "So reparieren wir",
    em: "einen Sparren.",
    link: { href: "/kontakt", label: "Schaden melden" },
    steps: [
      { title: "Schaden finden", text: "Wir sehen uns die Stelle genau an und prüfen, wie weit der Schaden reicht." },
      { title: "Ausschneiden", text: "Das geschädigte Holz wird sauber herausgeschnitten." },
      { title: "Neues Holz", text: "Ein passendes Ersatzstück wird eingesetzt." },
      { title: "Laschen", text: "Seitliche Laschen verbinden altes und neues Holz kraftschlüssig." },
      { title: "Verschrauben", text: "Bolzen und Schrauben sichern die Verbindung dauerhaft." },
    ],
    render: (s) => {
      const cut = s[1];
      return (
        <>
          <rect x="80" y="260" width="320" height="100" className="bs-wood" />
          <rect x="620" y="260" width="300" height="100" className="bs-wood" />
          <g style={{ opacity: 1 - clamp(cut * 2 - 1), transform: `translateY(${clamp(cut * 2 - 1) * 120}px)` }}>
            <rect x="400" y="260" width="220" height="100" className="bs-wood" />
            <g style={{ opacity: Math.max(s[0], 0) }}>
              <rect x="430" y="270" width="160" height="80" rx="30" className="bs-rot" />
              {[[460, 300], [520, 290], [560, 330], [490, 335]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" className="bs-rot-dot" />)}
            </g>
          </g>
          <circle cx="510" cy="310" r={70 + 10 * Math.sin(s[0] * Math.PI)} className="bs-focus" style={{ opacity: s[0] * (1 - cut) }} />
          <path d="M400 230 V390 M620 230 V390" pathLength="1" className="bs-cutline" style={draw(clamp(cut * 2))} />
          <rect x="400" y="260" width="220" height="100" className="bs-wood bs-new" style={drop(s[2], -140)} />
          <rect x="320" y="275" width="380" height="70" className="bs-plate" style={{ opacity: s[3] * 0.92, transform: `translateX(${(1 - s[3]) * -200}px)` }} />
          {[[350, 293], [350, 327], [440, 310], [580, 310], [670, 293], [670, 327]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={9 * stagger(s[4], i, 6)} className="bs-bolt" />
          ))}
          <Labels s={s} items={[
            { step: 0, at: [470, 300], x: 330, y: 170, anchor: "end", label: "Schadstelle" },
            { step: 2, at: [600, 270], x: 700, y: 170, label: "Ersatzholz" },
            { step: 3, at: [690, 340], x: 780, y: 450, label: "Lasche" },
          ]} />
        </>
      );
    },
  },
};

export default function ServiceBuild({ slug, kicker }) {
  const scene = SCENES[slug];
  if (!scene) return null;
  return (
    <BuildScene
      eyebrow={`${kicker} / Schritt für Schritt`}
      title={scene.title}
      em={scene.em}
      steps={scene.steps}
      link={scene.link}
      render={scene.render}
    />
  );
}
