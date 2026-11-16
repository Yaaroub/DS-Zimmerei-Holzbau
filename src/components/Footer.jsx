"use client";

import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram } from "lucide-react";
import { business, socialProfiles } from "@/lib/business";
import { places } from "@/lib/places";

const socialIcons = { Instagram, Facebook };

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-wrap">
        <div className="footer-top">
          <div>
            <Link href="/" className="footer-brand">
              <Image src="/ds-logo-128.webp" alt="DS Zimmerei & Holzbau" width={72} height={72} />
              <span>Handwerk,<br /><em>das bleibt.</em></span>
            </Link>
            <p>Zimmerermeister Dennis Steckel<br />{business.address.streetAddress} · {business.address.postalCode} {business.address.addressLocality}</p>
          </div>
          <div>
            <h2>Entdecken</h2>
            <Link href="/leistungen">Leistungen</Link>
            <Link href="/projekte">Werkarchiv</Link>
            <Link href="/ueber-uns">Über DS</Link>
            <Link href="/ratgeber">Wissen</Link>
            <Link href="/region">Region</Link>
            <Link href="/kontakt">Kontakt</Link>
          </div>
          <div>
            <h2>Direkter Kontakt</h2>
            <a href={`tel:${business.telephone}`}>0172 9759134</a>
            <a href={`mailto:${business.email}`}>{business.email}</a>
            <p>Grebin bei Plön<br />Schleswig-Holstein<br />{business.openingHours.label}</p>
            <a className="footer-rating" href={business.mapsUrl} target="_blank" rel="noopener noreferrer">
              <span aria-hidden="true">★★★★★</span> {business.googleRating.value} bei {business.googleRating.count} Google-Bewertungen
            </a>
            <p className="footer-places">Zimmerei in {places.map((place, index) => <span key={place.slug}>{index > 0 && ", "}<Link href={`/region/${place.slug}`}>{place.name}</Link></span>)}</p>
            <div className="footer-social" aria-label="DS Zimmerei & Holzbau auf Social Media">
              {socialProfiles.map(({ label, href }) => {
                const Icon = socialIcons[label];
                return <a key={label} className="footer-social-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} in neuem Tab öffnen`}>
                  <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
                  <span>{label}</span>
                </a>;
              })}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} DS Zimmerei &amp; Holzbau</span>
          <div>
            <Link href="/impressum">Impressum</Link>
            <Link href="/datenschutz">Datenschutz</Link>
            <button type="button" onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}>Cookie-Einstellungen</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
