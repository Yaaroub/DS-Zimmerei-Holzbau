import ProjekteSection from "@/components/ProjekteSection";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projekte: Dach- und Holzbau aus der Region",
  description: "Dokumentierte Projekte von DS Zimmerei & Holzbau: Dachsanierungen, Fassaden, Außentreppe, Carport, Holzbau und Umbau. Mit Fotos und Vorher-Nachher-Vergleichen.",
  path: "/projekte",
});

export default function ProjektePage() {
  return <main><header className="page-intro"><div className="page-wrap"><h1><span className="eyebrow h1-eyebrow">Projekte · Zimmerei &amp; Holzbau im Kreis Plön</span>Jedes Projekt<br /><em>erzählt mehr.</em></h1><p>Hier sehen Sie reale Arbeiten aus dem Betrieb: vom Dach in Preetz und Molfsee über Fassaden bis zu Holzbauten im Außenbereich. Zu jedem Projekt finden Sie, was zu tun war und was im Detail gemacht wurde.</p></div></header><ProjekteSection full /></main>;
}
