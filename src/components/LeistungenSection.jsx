import Link from "next/link";
import Image from "@/components/SmartImage";
import ServiceIcon from "@/components/ServiceIcon";
import { services } from "@/lib/siteContent";
import { serviceGroups, serviceMeta } from "@/lib/serviceMeta";

export function ServiceTile({ service }) {
  return (
    <Link href={`/leistungen/${service.slug}`} className="service-tile">
      <span className="service-tile-photo" aria-hidden="true">
        <Image src={service.image} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" />
      </span>
      <span className="service-tile-icon"><ServiceIcon slug={service.slug} /></span>
      <span className="service-tile-copy">
        <strong>{service.title}</strong>
        <small>{serviceMeta[service.slug]?.short}</small>
      </span>
      <span className="service-tile-arrow" aria-hidden="true">→</span>
    </Link>
  );
}

export default function LeistungenSection({ full = false }) {
  if (full) {
    return (
      <section id="leistungen" className="services-overview">
        <div className="page-wrap">
          {serviceGroups.map((group) => {
            const items = services.filter((service) => serviceMeta[service.slug]?.group === group);
            return (
              <div key={group} className="services-group">
                <div className="services-group-head">
                  <h2>{group}</h2>
                  <span>{items.length} {items.length === 1 ? "Leistung" : "Leistungen"}</span>
                </div>
                <div className={`services-grid services-grid-${items.length}`}>
                  {items.map((service) => <ServiceTile key={service.slug} service={service} />)}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section id="leistungen" className="editorial-services">
      <div className="page-wrap">
        <div className="section-head">
          <div><p className="eyebrow">Leistungen / unsere Arbeitsbereiche</p><h2>Was wir können.<br /><em>Und warum es zählt.</em></h2></div>
          <div><p>Vom Dach über die Fassade bis zur maßgefertigten Holzkonstruktion – alles aus einer Hand, vom Meister begleitet.</p></div>
        </div>
        <div className="services-grid services-grid-home">
          {services.map((service) => <ServiceTile key={service.slug} service={service} />)}
        </div>
        <Link href="/leistungen" className="text-link">Alle Leistungen im Überblick</Link>
      </div>
    </section>
  );
}
