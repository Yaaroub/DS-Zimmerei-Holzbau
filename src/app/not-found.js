import Link from "next/link";

export const metadata = { title: "Seite nicht gefunden", robots: { index: false } };

export default function NotFound() {
  return (
    <main>
      <section className="final-cta" style={{ minHeight: "70vh", display: "flex", alignItems: "center" }}>
        <div className="page-wrap">
          <p className="eyebrow">Fehler 404</p>
          <h1>Diese Seite gibt es<br /><em>leider nicht.</em></h1>
          <p>Vielleicht wurde sie verschoben. Hier geht es weiter:</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 28 }}>
            <Link href="/" className="button button-light">Zur Startseite</Link>
            <Link href="/leistungen" className="button button-light">Leistungen</Link>
            <Link href="/kontakt" className="button button-light">Kontakt</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
