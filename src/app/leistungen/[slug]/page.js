import Image from "@/components/SmartImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectCard from "@/components/ProjectCard";
import ServiceBuild from "@/components/ServiceBuild";
import ServiceIcon from "@/components/ServiceIcon";
import { ServiceTile } from "@/components/LeistungenSection";
import { getService, projects, services, siteUrl } from "@/lib/siteContent";
import { serviceArea, serviceMeta } from "@/lib/serviceMeta";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { serviceKnowledge } from "@/lib/serviceKnowledge";
import { places as localPlaces } from "@/lib/places";

export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  const short = serviceMeta[slug]?.short || service.intro;
  const description = serviceMeta[slug]?.metaDescription || `${short} Meisterbetrieb aus Grebin – für Plön, Preetz, Kiel & Umgebung.`;
  return pageMetadata({ title: serviceMeta[slug]?.seoTitle || service.title, description, path: `/leistungen/${slug}`, image: service.image, imageAlt: service.title });
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const meta = serviceMeta[slug] || {};
  const knowledge = serviceKnowledge[slug];
  const faq = [...service.faq, ...(knowledge?.faq || [])];
  const related = service.projects.map((projectSlug) => projects.find((project) => project.slug === projectSlug)).filter(Boolean);
  const places = [...new Set(related.map((project) => project.location).filter(Boolean))];
  const others = [...services.filter((item) => item.slug !== slug && serviceMeta[item.slug]?.group === meta.group), ...services.filter((item) => serviceMeta[item.slug]?.group !== meta.group)].slice(0, 3);
  const pageUrl = `${siteUrl}/leistungen/${slug}`;
  const schema = { "@context": "https://schema.org", "@graph": [
    {
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: service.title,
      serviceType: service.title,
      description: service.intro,
      provider: { "@id": `${siteUrl}/#business` },
      areaServed: serviceArea.map((name) => ({ "@type": "City", name })),
      url: pageUrl,
      image: `${siteUrl}${service.image}`,
      hasOfferCatalog: { "@type": "OfferCatalog", name: service.title, itemListElement: service.scope.map(([name, description]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name, description } })) },
    },
    { "@type": "FAQPage", "@id": `${pageUrl}#faq`, mainEntity: faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
    breadcrumbSchema([{ name: "Start", path: "/" }, { name: "Leistungen", path: "/leistungen" }, { name: service.title, path: `/leistungen/${slug}` }]),
  ] };

  return <main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="detail-hero service-hero">
      <div className="detail-hero-image"><Image src={service.image} alt="" fill priority sizes="100vw" /></div>
      <div className="detail-hero-shade" />
      <div className="page-wrap detail-hero-inner">
        <nav className="breadcrumbs" aria-label="Brotkrumen"><Link href="/">Start</Link><span>/</span><Link href="/leistungen">Leistungen</Link><span>/</span><span>{service.title}</span></nav>
        <p className="service-hero-badge"><ServiceIcon slug={slug} size={34} /><span>{meta.group || service.kicker}</span></p>
        <h1>{service.title}<span className="h1-place">in Plön, Preetz, Kiel &amp; Umgebung</span></h1>
        <p>{meta.short}</p>
        <div className="service-hero-actions"><Link href={`/kontakt?leistung=${slug}`} className="button button-light">Vorhaben besprechen</Link><a href="tel:+491729759134" className="hero-second">0172 975 91 34</a></div>
        <ul className="service-hero-facts">
          <li><strong>Einsatzgebiet</strong><span>Kreis Plön, Kiel &amp; Umgebung</span></li>
          <li><strong>Referenzen</strong><span>{related.length} {related.length === 1 ? "Projekt" : "Projekte"}{places.length ? ` in ${places.join(", ")}` : ""}</span></li>
          <li><strong>Ansprechpartner</strong><span>Zimmerermeister Dennis Steckel</span></li>
        </ul>
      </div>
    </header>

    <section className="section-pad section-cream">
      <div className="page-wrap service-intro">
        <div>
          <p className="eyebrow">Worum es geht</p>
          <h2>{service.title}<br /><em>kurz erklärt.</em></h2>
          <p className="large-copy">{service.intro}</p>
          <p>{service.suited}</p>
        </div>
        <aside className="service-summary" aria-label="Auf einen Blick">
          <p className="eyebrow">Auf einen Blick</p>
          <dl>
            <div><dt>Leistung</dt><dd>{service.title}</dd></div>
            <div><dt>Dazu gehört</dt><dd>{service.scope.map(([title]) => title).join(" · ")}</dd></div>
            <div><dt>Wo</dt><dd>Grebin, Plön, Preetz, Kiel und Umgebung</dd></div>
            <div><dt>Wer</dt><dd>DS Zimmerei &amp; Holzbau, Meisterbetrieb</dd></div>
          </dl>
          <Link href={`/kontakt?leistung=${slug}`} className="text-link">Termin vor Ort vereinbaren</Link>
        </aside>
      </div>
    </section>

    <section className="section-pad section-white">
      <div className="page-wrap">
        <div className="section-head"><div><p className="eyebrow">Leistungsumfang</p><h2>Die Arbeit steckt<br /><em>im Detail.</em></h2></div></div>
        <div className="service-scope-grid">
          {service.scope.map(([title, text]) => (
            <article key={title} className="service-scope-card">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5 9 17.5 20 6.5" /></svg>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="service-process">
          <p className="eyebrow">So gehen wir vor</p>
          <ol>
            {service.process.map((step, index) => (
              <li key={step}><span>{index + 1}</span><p>{step}</p></li>
            ))}
          </ol>
        </div>
      </div>
    </section>

    {knowledge && <section className="section-pad section-cream"><div className="page-wrap guide-article"><aside><p className="eyebrow">Fachwissen</p><ol>{knowledge.sections.map(([title]) => <li key={title}>{title}</li>)}</ol></aside><div><h2 className="knowledge-heading">{knowledge.heading}</h2>{knowledge.sections.map(([title, text], index) => <section key={title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{text}</p></section>)}<div className="guide-related"><p className="eyebrow">{service.title} in Ihrer Nähe</p>{localPlaces.map((place) => <Link key={place.slug} href={`/region/${place.slug}`}>Zimmerei {place.name}</Link>)}</div></div></div></section>}

    <ServiceBuild slug={slug} kicker={service.kicker} />

    {related.length > 0 && <section className="section-pad section-cream"><div className="page-wrap"><div className="section-head"><div><p className="eyebrow">Aus der Praxis</p><h2>Passende<br /><em>Arbeiten.</em></h2></div><p>Echte Projekte aus der Region, bei denen diese Leistung zum Einsatz kam.</p></div><div className="project-grid">{related.map((project) => <ProjectCard key={project.slug} project={project} />)}</div></div></section>}

    <section className="section-pad section-white"><div className="page-wrap faq-layout"><div><p className="eyebrow">Häufige Fragen</p><h2>Gut zu wissen,<br /><em>bevor es losgeht.</em></h2></div><div className="faq-list">{faq.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section>

    <section className="section-pad section-cream"><div className="page-wrap"><div className="section-head"><div><p className="eyebrow">Weitere Leistungen</p><h2>Oft hängt das eine<br /><em>mit dem anderen zusammen.</em></h2></div></div><div className="services-grid">{others.map((item) => <ServiceTile key={item.slug} service={item} />)}</div></div></section>

    <section className="final-cta"><div className="page-wrap"><p className="eyebrow">Nächster Schritt</p><h2>Beschreiben Sie uns<br /><em>Ihr Vorhaben.</em></h2><p>Eine kurze Schilderung und der Standort genügen für den ersten Kontakt. Technische Details klären wir gemeinsam.</p><Link href={`/kontakt?leistung=${slug}`} className="button button-light">Kontakt aufnehmen</Link></div></section>
  </main>;
}
