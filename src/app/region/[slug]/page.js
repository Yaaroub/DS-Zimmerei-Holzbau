import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectCard from "@/components/ProjectCard";
import { ServiceTile } from "@/components/LeistungenSection";
import { getProject, getService, siteUrl } from "@/lib/siteContent";
import { getPlace, places } from "@/lib/places";
import { business } from "@/lib/business";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export function generateStaticParams() { return places.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) return {};
  return pageMetadata({ title: place.seoTitle, description: place.metaDescription || place.lead, path: `/region/${slug}` });
}

export default async function PlacePage({ params }) {
  const { slug } = await params;
  const place = getPlace(slug);
  if (!place) notFound();
  const placeServices = place.services.map(getService).filter(Boolean);
  const placeProjects = place.projects.map(getProject).filter(Boolean);
  const others = places.filter((item) => item.slug !== slug);
  const pageUrl = `${siteUrl}/region/${slug}`;
  const schema = { "@context": "https://schema.org", "@graph": [
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: `Zimmerei in ${place.name} – ${business.name}`,
      description: place.lead,
      inLanguage: "de-DE",
      about: { "@id": `${siteUrl}/#business` },
      mentions: placeProjects.map((project) => ({ "@type": "CreativeWork", name: project.title, url: `${siteUrl}/projekte/${project.slug}` })),
    },
    {
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: `Zimmerei & Holzbau in ${place.name}`,
      serviceType: "Zimmerei",
      provider: { "@id": `${siteUrl}/#business` },
      areaServed: { "@type": "City", name: place.name, geo: { "@type": "GeoCoordinates", latitude: place.coords[0], longitude: place.coords[1] } },
      hasOfferCatalog: { "@type": "OfferCatalog", name: `Leistungen in ${place.name}`, itemListElement: placeServices.map((service) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: service.title, url: `${siteUrl}/leistungen/${service.slug}` } })) },
    },
    { "@type": "FAQPage", "@id": `${pageUrl}#faq`, mainEntity: place.faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
    breadcrumbSchema([{ name: "Start", path: "/" }, { name: "Region", path: "/region" }, { name: place.name, path: `/region/${slug}` }]),
  ] };

  return <main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="page-intro">
      <div className="page-wrap">
        <nav className="breadcrumbs" aria-label="Brotkrumen"><Link href="/">Start</Link><span>/</span><Link href="/region">Region</Link><span>/</span><span>{place.name}</span></nav>
        <h1><span className="eyebrow h1-eyebrow">Zimmerei in {place.name} · Meisterbetrieb aus Grebin</span>Zimmerei für<br /><em>{place.name}.</em></h1>
        <p>{place.lead}</p>
        <span className="page-intro-count">{place.distance} Luftlinie von unserem Betrieb in Grebin</span>
      </div>
    </header>

    <section className="section-pad section-cream">
      <div className="page-wrap service-intro">
        <div>
          <p className="eyebrow">Vor Ort in {place.name}</p>
          <h2>Dach und Holzbau<br /><em>in {place.name}.</em></h2>
          {place.text.map((paragraph, index) => <p key={index} className={index === 0 ? "large-copy" : undefined}>{paragraph}</p>)}
        </div>
        <aside className="service-summary" aria-label="Auf einen Blick">
          <p className="eyebrow">Auf einen Blick</p>
          <dl>
            <div><dt>Betrieb</dt><dd>{business.name}, Zimmerei-Meisterbetrieb</dd></div>
            <div><dt>Ansprechpartner</dt><dd>Zimmerermeister Dennis Steckel</dd></div>
            <div><dt>Standort</dt><dd>{business.address.streetAddress}, {business.address.postalCode} {business.address.addressLocality}</dd></div>
            <div><dt>Entfernung</dt><dd>{place.distance} Luftlinie bis {place.name}</dd></div>
            <div><dt>Telefon</dt><dd><a href={`tel:${business.telephone}`}>0172 975 91 34</a></dd></div>
          </dl>
          <Link href={`/kontakt?ort=${encodeURIComponent(place.name)}`} className="text-link">Besichtigung in {place.name} anfragen</Link>
        </aside>
      </div>
    </section>

    {placeProjects.length > 0 && <section className="section-pad section-white"><div className="page-wrap"><div className="section-head"><div><p className="eyebrow">Referenzen</p>{place.regionalReferences ? <h2>Referenzen<br /><em>aus der Region.</em></h2> : <h2>Projekte in und<br /><em>um {place.name}.</em></h2>}</div><p>{place.regionalReferences ? "Dokumentierte Arbeiten aus dem Kreis Plön und dem Kieler Umland – so arbeiten wir auch bei Ihnen." : "Echte, dokumentierte Arbeiten aus der Region – mit Fotos und Beschreibung der Ausführung."}</p></div><div className="project-grid">{placeProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}</div></div></section>}

    <section className="section-pad section-cream"><div className="page-wrap"><div className="section-head"><div><p className="eyebrow">Leistungen</p><h2>Was wir in {place.name}<br /><em>für Sie bauen.</em></h2></div><Link href="/leistungen" className="text-link">Alle Leistungen</Link></div><div className="services-grid">{placeServices.map((service) => <ServiceTile key={service.slug} service={service} />)}</div></div></section>

    <section className="section-pad section-white"><div className="page-wrap faq-layout"><div><p className="eyebrow">Häufige Fragen</p><h2>Zimmerei in {place.name}:<br /><em>gut zu wissen.</em></h2></div><div className="faq-list">{place.faq.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section>

    <section className="section-pad section-cream"><div className="page-wrap project-service-links"><div><p className="eyebrow">Weitere Orte</p><h2>Auch in<br /><em>Ihrer Nähe.</em></h2></div><div>{others.map((item) => <Link key={item.slug} href={`/region/${item.slug}`}><span>Zimmerei in {item.name}</span></Link>)}<Link href="/region"><span>Karte mit allen Projekten</span></Link></div></div></section>

    <section className="final-cta"><div className="page-wrap"><p className="eyebrow">Ihr Vorhaben in {place.name}</p><h2>Lassen Sie uns<br /><em>darüber sprechen.</em></h2><p>Beschreiben Sie uns kurz Ihr Gebäude und was Sie vorhaben. Wir melden uns persönlich bei Ihnen.</p><Link href={`/kontakt?ort=${encodeURIComponent(place.name)}`} className="button button-light">Projekt besprechen</Link></div></section>
  </main>;
}
