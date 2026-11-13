import KontaktSection from "@/components/KontaktSection";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Kontakt & Projektanfrage", description: "Fragen Sie DS Zimmerei & Holzbau für Ihr Dach-, Holzbau- oder Sanierungsvorhaben an. Kontakt zu Dennis Steckel in Grebin bei Plön.", path: "/kontakt" });

export default function ContactPage() { return <main><header className="page-intro"><div className="page-wrap"><h1><span className="eyebrow h1-eyebrow">Kontakt · Zimmerei in Grebin bei Plön</span>Erzählen Sie uns,<br /><em>was Sie vorhaben.</em></h1><p>Eine kurze Beschreibung Ihres Projekts reicht für den Anfang. Ob Neubau, Sanierung oder Reparatur: Wir besprechen gemeinsam, was als Nächstes sinnvoll ist.</p></div></header><KontaktSection /></main>; }
