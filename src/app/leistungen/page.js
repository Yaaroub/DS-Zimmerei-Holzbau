import Link from "next/link";
import LeistungenSection from "@/components/LeistungenSection";
import { services, siteUrl } from "@/lib/siteContent";
import { serviceMeta } from "@/lib/serviceMeta";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Leistungen: Zimmerei, Dach, Holzbau & Fassade im Kreis Plön",
  description: "Dachsanierung, energetische Dachsanierung, Dachstühle & Gauben, Holzrahmenbau, Holzfassaden, Carports, Balkone, Innenausbau und Reparaturen – vom Zimmerermeister aus Grebin bei Plön.",
  path: "/leistungen",
});

const facts = [
  ["Meisterbetrieb", "Zimmerermeister Dennis Steckel ist Ihr direkter Ansprechpartner."],
  ["Aus einer Hand", "Dach, Dämmung, Gauben und Fassade werden zusammen geplant und gebaut."],
  ["Regional", "Aus Grebin für den Kreis Plön, Kiel und Umgebung."],
];

export default function LeistungenPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Leistungen von DS Zimmerei & Holzbau",
        itemListElement: services.map((service, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${siteUrl}/leistungen/${service.slug}`,
          name: service.title,
          description: serviceMeta[service.slug]?.short,
        })),
      },
      breadcrumbSchema([{ name: "Start", path: "/" }, { name: "Leistungen", path: "/leistungen" }]),
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className="page-intro">
        <div className="page-wrap">
          <p className="eyebrow">Leistungen / Überblick</p>
          <h1>Handwerk, das<br /><em>zusammenpasst.</em></h1>
          <p>DS Zimmerei &amp; Holzbau ist ein Zimmerei-Meisterbetrieb aus Grebin bei Plön. Wir sanieren Dächer, bauen Gauben, Holzrahmenbauten, Fassaden, Carports und Treppen – und kümmern uns um Innenausbau und Reparaturen am Bestand.</p>
          <ul className="services-facts">
            {facts.map(([title, text]) => (
              <li key={title}><strong>{title}</strong><span>{text}</span></li>
            ))}
          </ul>
        </div>
      </header>
      <LeistungenSection full />
      <section className="final-cta">
        <div className="page-wrap">
          <p className="eyebrow">Nicht sicher, was Sie brauchen?</p>
          <h2>Erzählen Sie uns<br /><em>von Ihrem Haus.</em></h2>
          <p>Oft hängt das eine mit dem anderen zusammen. Wir schauen uns das vor Ort an und sagen Ihnen, was sinnvoll ist.</p>
          <Link href="/kontakt" className="button button-light">Vorhaben besprechen</Link>
        </div>
      </section>
    </main>
  );
}
