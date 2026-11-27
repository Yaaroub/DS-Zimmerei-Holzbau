import KontaktSection from "@/components/KontaktSection";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Kontakt & Angebot anfragen – Zimmerei bei Plön", description: "Angebot für Dachsanierung, Gaube oder Holzbau anfragen: Zimmerermeister Dennis Steckel, Behler Weg 11, 24329 Grebin. Tel. 0172 975 91 34, Mo–Fr 7–17 Uhr.", path: "/kontakt" });

export default function ContactPage() { return <main><header className="page-intro"><div className="page-wrap"><h1><span className="eyebrow h1-eyebrow">Kontakt · Zimmerei in Grebin bei Plön</span>Erzählen Sie uns,<br /><em>was Sie vorhaben.</em></h1><p>Eine kurze Beschreibung Ihres Projekts reicht für den Anfang. Ob Neubau, Sanierung oder Reparatur: Wir besprechen gemeinsam, was als Nächstes sinnvoll ist.</p></div></header><KontaktSection /></main>; }
