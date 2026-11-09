"use client";

import BuildScene, { Labels, clamp, draw, drop, growX, growY, slide, stagger } from "@/components/BuildScene";

const range = (n) => Array.from({ length: n }, (_, i) => i);

/* ---------- Dachaufbau im Querschnitt (für Dachsanierung & energetische Sanierung) ---------- */
const RAFTERS = [150, 300, 450, 600, 750];
function RoofStack({ s, mode }) {
  const isEnergy = mode === "energy";
  // Schritt-Zuordnung je nach Szene
  const st = isEnergy
    ? { cavity: s[1], vapour: s[2], board: s[3], membrane: s[4], counter: s[4], batten: s[5], tiles: s[5] }
    : { cavity: 1, vapour: 1, board: 0, membrane: s[2], counter: s[3], batten: s[3], tiles: s[4] };
  const old = isEnergy ? 0 : 1 - s[0];
  const leak = isEnergy ? clamp(1 - 0.45 * st.cavity - 0.15 * st.vapour - 0.35 * st.board) : 0;

  return (
    <g transform="rotate(-12 500 330)">
      {/* Innenbekleidung + Dampfbremse */}
      <rect x="110" y="452" width="780" height="12" className="bs-panel" style={{ opacity: isEnergy ? st.vapour : 1 }} />
      <path d="M110 446 H890" pathLength="1" className="bs-membrane" style={draw(st.vapour)} />
      {/* Zwischensparrendämmung */}
      {RAFTERS.slice(0, -1).map((x, i) => (
        <rect key={x} x={x + 40} y="300" width="110" height="140" fill="url(#bs-soft)" style={growY(stagger(st.cavity, i, 4))} />
      ))}
      {/* Sparren */}
      {RAFTERS.map((x) => (
        <rect key={x} x={x} y="296" width="40" height="148" className={!isEnergy && s[1] > 0 && s[1] < 1 ? "bs-wood is-check" : "bs-wood"} />
      ))}
      {!isEnergy && <rect x="450" y="262" width="40" height="34" className="bs-wood bs-new" style={drop(s[1], -60)} />}
      {/* Aufsparrendämmung Holzweichfaser */}
      {isEnergy && range(5).map((i) => (
        <rect key={i} x={110 + i * 156} y="232" width="156" height="64" fill="url(#bs-fibre)" stroke="#8c6a3f" strokeWidth="1" style={drop(stagger(st.board, i, 5), -70)} />
      ))}
      {/* Unterdeckbahn */}
      <path d={isEnergy ? "M100 226 H900" : "M100 290 H900"} pathLength="1" className="bs-membrane bs-membrane-out" style={draw(st.membrane)} />
      {/* Konterlattung */}
      {RAFTERS.map((x, i) => (
        <rect key={x} x={x + 6} y={isEnergy ? 200 : 264} width="28" height="24" className="bs-wood" style={drop(stagger(st.counter, i, 5))} />
      ))}
      {/* Traglattung */}
      {range(16).map((i) => (
        <rect key={i} x={112 + i * 49} y={isEnergy ? 178 : 242} width="20" height="20" className="bs-wood-dark" style={drop(stagger(st.batten, i, 16), -30)} />
      ))}
      {/* Ziegel */}
      {range(7).map((i) => (
        <rect key={i} x={96 + i * 116} y={isEnergy ? 150 : 214} width="134" height="22" rx="4" fill="url(#bs-tile)" stroke="rgba(255,255,255,.2)" transform={`rotate(5 ${96 + i * 116} ${isEnergy ? 150 : 214})`} style={drop(stagger(st.tiles, i, 7), -50)} />
      ))}
      {/* Alte Eindeckung, die abgenommen wird */}
      {!isEnergy && (
        <g style={{ opacity: old, transform: `translateY(${(1 - old) * -120}px)` }} className="bs-old">
          {range(16).map((i) => <rect key={i} x={112 + i * 49} y="270" width="18" height="18" />)}
          {range(7).map((i) => <rect key={i} x={96 + i * 116} y="244" width="134" height="20" rx="3" transform={`rotate(${4 + (i % 3)} ${96 + i * 116} 244)`} />)}
        </g>
      )}
      {/* Dachrinne */}
      {!isEnergy && (
        <g style={drop(s[5], -30)} className="bs-metal">
          <path d="M70 250 q0 40 34 40 q34 0 34 -40" fill="none" strokeWidth="8" />
          <path d="M104 290 V400" strokeWidth="10" />
        </g>
      )}
      {/* Wärmeverlust */}
      {isEnergy && [225, 375, 525, 675].map((x, i) => (
        <path key={x} d={`M${x} 520 V${520 - 420 * leak - 20}`} className="bs-heat" markerEnd="url(#bs-arrow)" style={{ opacity: 0.25 + leak * 0.75, animationDelay: `${i * 0.2}s` }} />
      ))}
    </g>
  );
}

/* ---------- Szenen je Leistung ---------- */
const SCENES = {
  dachsanierung: {
    title: "So läuft eine",
    em: "Dachsanierung ab.",
    link: { href: "/projekte/dachsanierung-preetz", label: "Beispiel: Dachsanierung in Preetz" },
    steps: [
      { title: "Abdecken", text: "Alte Ziegel und Lattung werden abgenommen – darunter zeigt sich der Zustand des Daches." },
      { title: "Tragwerk prüfen", text: "Wir prüfen jeden Sparren. Wo nötig, wird verstärkt oder aufgedoppelt." },
      { title: "Unterdeckbahn", text: "Eine diffusionsoffene Bahn schützt die Konstruktion vor Wasser von außen." },
      { title: "Konter- und Traglattung", text: "Die Lattung sorgt für Hinterlüftung und trägt die neuen Ziegel." },
      { title: "Neu eindecken", text: "Die Dachfläche wird mit neuen Ziegeln eingedeckt." },
      { title: "Anschlüsse & Rinne", text: "Zum Schluss folgen Rinne, Fallrohr und alle Anschlüsse." },
    ],
    render: (s) => (
      <>
        <RoofStack s={s} mode="renovation" />
        <Labels s={s} items={[
          { step: 1, at: [470, 248], x: 470, y: 120, label: "Aufdopplung" },
          { step: 2, at: [760, 262], x: 830, y: 140, label: "Unterdeckbahn" },
          { step: 3, at: [300, 290], x: 210, y: 140, anchor: "end", label: "Lattung" },
          { step: 4, at: [640, 230], x: 700, y: 90, label: "Tonziegel" },
          { step: 5, at: [104, 330], x: 70, y: 470, label: "Dachrinne" },
        ]} />
      </>
    ),
  },
  "energetische-dachsanierung": {
    title: "So wird ein Dach",
    em: "energetisch saniert.",
    link: { href: "/projekte/energetische-dachsanierung-molfsee", label: "Beispiel aus Molfsee" },
    steps: [
      { title: "Ausgangslage", text: "Ohne ausreichende Dämmung geht viel Wärme über das Dach verloren." },
      { title: "Zwischensparrendämmung", text: "Die Felder zwischen den Sparren werden vollständig gedämmt." },
      { title: "Dampfbremse", text: "Auf der Innenseite verhindert sie, dass feuchte Raumluft in die Dämmung zieht." },
      { title: "Holzweichfaser", text: "Eine Aufsparrendämmung aus Holzweichfaser schließt die Wärmebrücken über den Sparren." },
      { title: "Unterdeckung", text: "Unterdeckbahn und Konterlattung schützen und hinterlüften den Aufbau." },
      { title: "Lattung & Eindeckung", text: "Traglattung und Ziegel schließen das Dach – deutlich weniger Wärme geht verloren." },
    ],
    render: (s) => (
      <>
        <RoofStack s={s} mode="energy" />
        <Labels s={s} items={[
          { step: 1, at: [260, 420], x: 120, y: 560, label: "Zwischensparren" },
          { step: 2, at: [560, 430], x: 600, y: 560, label: "Dampfbremse" },
          { step: 3, at: [700, 200], x: 760, y: 90, label: "Holzweichfaser" },
          { step: 5, at: [300, 172], x: 230, y: 90, anchor: "end", label: "Ziegel" },
        ]} />
      </>
    ),
  },
  "dachstuehle-gauben": {
    title: "So entsteht",
    em: "eine Gaube.",
    link: { href: "/projekte/dachsanierung-gauben-molfsee", label: "Beispiel: Gauben in Molfsee" },
    steps: [
      { title: "Dach öffnen", text: "Die Dachfläche wird an der richtigen Stelle geöffnet, die Sparren werden ausgewechselt." },
      { title: "Gaubenständer", text: "Die Ständer der Gaube werden gestellt – das ist das Gerüst für Wände und Fenster." },
      { title: "Gaubendach", text: "Das Dach der Gaube wird aufgesetzt und an das Hauptdach angeschlossen." },
      { title: "Fenster", text: "Das Fenster wird eingebaut – hier entsteht der Gewinn an Licht und Raum." },
      { title: "Verkleidung", text: "Die Gaubenwangen bekommen eine Verkleidung, z. B. als Boden-Deckel-Schalung." },
      { title: "Anschlüsse & Eindeckung", text: "Bleche und Ziegel schließen die Gaube dicht an die Dachfläche an." },
    ],
    render: (s) => (
      <>
        <rect x="160" y="400" width="680" height="170" fill="url(#bs-brick)" stroke="rgba(255,255,255,.2)" />
        <rect x="120" y="140" width="760" height="260" fill="url(#bs-roof)" />
        <path d="M120 140 H880" className="bs-ridge-line" />
        {/* Öffnung */}
        <rect x="370" y="200" width="260" height="200" className="bs-cut" pathLength="1" style={draw(s[0])} />
        <rect x="370" y="200" width="260" height="200" className="bs-opening" style={{ opacity: clamp(s[0] * 2 - 1) }} />
        {/* Ständer */}
        {[372, 430, 490, 550, 610].map((x, i) => (
          <rect key={x} x={x} y="232" width="18" height="168" className="bs-wood" style={growY(stagger(s[1], i, 5))} />
        ))}
        {/* Gaubendach */}
        <g style={drop(s[2], -60)}>
          <polygon points="350,236 650,236 640,206 360,206" className="bs-wood" />
          <polygon points="356,206 644,206 630,176 370,176" fill="url(#bs-roof)" stroke="rgba(255,255,255,.25)" />
        </g>
        {/* Fenster */}
        <g style={{ opacity: s[3], transform: `scale(${0.85 + 0.15 * s[3]})`, transformOrigin: "500px 320px" }}>
          <rect x="415" y="258" width="170" height="122" className="bs-frame" />
          <rect x="425" y="268" width="150" height="102" className="bs-glass" />
          <path d="M500 268 V370" className="bs-frame-line" />
        </g>
        {/* Boden-Deckel-Schalung */}
        {range(10).map((i) => {
          const x = i < 3 ? 372 + i * 14 : i < 6 ? 586 + (i - 3) * 14 : 415 + (i - 6) * 44;
          const y = i < 6 ? 236 : 380;
          const h = i < 6 ? 164 : 20;
          const w = i < 6 ? 10 : 40;
          return <rect key={i} x={x} y={y} width={w} height={h} className="bs-larch" style={growY(stagger(s[4], i, 10), "top")} />;
        })}
        {/* Bleche + Eindeckung rund um die Gaube */}
        <g style={{ opacity: s[5] }}>
          <path d="M362 236 V400 M638 236 V400" className="bs-flash" />
          <rect x="360" y="398" width="280" height="10" className="bs-metal-fill" />
        </g>
        <Labels s={s} items={[
          { step: 1, at: [440, 330], x: 230, y: 300, anchor: "end", label: "Gaubenständer" },
          { step: 2, at: [600, 195], x: 760, y: 110, label: "Gaubendach" },
          { step: 4, at: [592, 300], x: 760, y: 300, label: "Boden-Deckel-Schalung" },
          { step: 5, at: [500, 403], x: 760, y: 450, label: "Anschlussblech" },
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
      { title: "Beplankung", text: "Holzwerkstoffplatten steifen die Wand aus." },
      { title: "Fassade", text: "Zum Schluss kommt die Fassade, z. B. kanadische Lärche mit Nut und Feder." },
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
          {range(18).map((i) => {
            const y = 516 - i * 22;
            const v = stagger(s[5], i, 18);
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
          <rect x="430" y="250" width="140" height="160" className="bs-glass" style={{ opacity: s[5] }} />
          <Labels s={s} items={[
            { step: 0, at: [200, 530], x: 120, y: 600, anchor: "end", label: "Schwelle" },
            { step: 1, at: [282, 330], x: 110, y: 330, anchor: "end", label: "Ständer" },
            { step: 2, at: [500, 260], x: 500, y: 90, label: "Sturz" },
            { step: 3, at: [740, 330], x: 890, y: 330, label: "Dämmung" },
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
      { title: "Dämmung", text: "Holzfaserdämmplatten bilden eine neue, diffusionsoffene Dämmebene." },
      { title: "Lattung", text: "Eine senkrechte Lattung schafft die Hinterlüftung für das Holz." },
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
        {range(4).map((i) => (
          <rect key={i} x={250 + i * 157.5} y="100" width="157.5" height="460" fill="url(#bs-fibre)" stroke="#8c6a3f" style={slide(stagger(s[1], i, 4), 100)} />
        ))}
        {range(8).map((i) => (
          <rect key={i} x={420 + i * 60} y="100" width="22" height="460" className="bs-wood" style={growY(stagger(s[2], i, 8), "top")} />
        ))}
        {range(16).map((i) => {
          const y = 532 - i * 28.5;
          const v = stagger(s[3], i, 16);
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
        <g style={{ opacity: s[4] }}>
          <rect x="650" y="220" width="150" height="160" className="bs-frame" />
          <rect x="660" y="230" width="130" height="140" className="bs-glass" />
          <rect x="640" y="380" width="170" height="10" className="bs-metal-fill" />
        </g>
        <Labels s={s} items={[
          { step: 1, at: [330, 330], x: 300, y: 70, anchor: "end", label: "Holzfaserdämmung" },
          { step: 2, at: [491, 300], x: 540, y: 70, label: "Lattung" },
          { step: 3, at: [720, 470], x: 560, y: 605, anchor: "end", label: "Rhombusleiste" },
          { step: 4, at: [725, 385], x: 920, y: 400, label: "Fensterbank" },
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
