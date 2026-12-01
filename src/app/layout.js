
import "./globals.css";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { CookieConsentProvider } from "@/components/cookies/CookieConsentProvider";
import CookieBanner from "@/components/cookies/CookieBanner";
import SiteMotion from "@/components/SiteMotion";
import { business, siteUrl, socialProfiles } from "@/lib/business";
import { services } from "@/lib/siteContent";
import { allOstholsteinPlaces, allPloenPlaces, districts, furtherArea, serviceKeywords, shortName } from "@/lib/serviceArea";

const siteName = business.name;

const description =
  "Zimmerei-Meisterbetrieb aus Grebin bei Plön: Dachsanierung mit Dämmung, Gauben, Dachstuhl, Holzrahmenbau, Holzfassade und Carport – für Plön, Preetz, Kiel und Umgebung.";

// Ortsbezogene Suchbegriffe (Leistung + Ort) und allgemeine Leistungsbegriffe.
const keywords = [
  ...["Zimmerei", "Zimmermann", "Dachsanierung", "Holzbau"].flatMap((term) => ["Plön", "Kreis Plön", "Preetz", "Eutin", "Ostholstein", "Kiel", "Lübeck", "Rendsburg"].map((place) => `${term} ${place}`)),
  "Zimmerei Grebin", "Zimmerei Schleswig-Holstein", "Gaube Plön", "Dachstuhl Kiel", "Carport Holz Plön",
  ...serviceKeywords,
];

export const metadata = {
  metadataBase: new URL(siteUrl),

  applicationName: siteName,

  title: {
    default: "Zimmerei Plön & Grebin – Dachsanierung, Gauben & Holzbau",
    template: "%s | DS Zimmerei",
  },

  description,
  keywords,
  authors: [{ name: "Dennis Steckel" }],
  creator: siteName,
  publisher: siteName,
  category: "Zimmerei",
  formatDetection: { telephone: true, email: true, address: true },

  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },

  other: {
    "geo.region": "DE-SH",
    "geo.placename": "Grebin",
    "geo.position": `${business.geo.latitude};${business.geo.longitude}`,
    ICBM: `${business.geo.latitude}, ${business.geo.longitude}`,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title: "Zimmerei Plön & Grebin – Dachsanierung, Gauben & Holzbau | DS Zimmerei",
    description,
    siteName,
    locale: "de_DE",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "DS Zimmerei & Holzbau – Meisterbetrieb in Schleswig-Holstein",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Zimmerei Plön & Grebin – Dachsanierung, Gauben & Holzbau | DS Zimmerei",
    description,
    images: ["/og-image.jpg"],
  },

  icons: {
    // Vereinfachtes Zeichen (Dach + „DS“), damit es auch im kleinen Google-Kreis lesbar bleibt.
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
      },
    ],
    shortcut: "/favicon.ico",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: siteName,
  url: siteUrl,
  inLanguage: "de-DE",
  publisher: { "@id": `${siteUrl}/#business` },
};

const businessSchema = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${siteUrl}/#business`,

  name: siteName,
  url: siteUrl,
  image: `${siteUrl}/og-image.jpg`,
  logo: `${siteUrl}/ds-logo.png`,

  telephone: business.telephone,
  email: business.email,

  address: {
    "@type": "PostalAddress",
    ...business.address,
  },

  hasMap: business.mapsUrl,
  sameAs: [business.mapsUrl, ...socialProfiles.map(({ href }) => href)],

  geo: { "@type": "GeoCoordinates", ...business.geo },
  openingHoursSpecification: [{
    "@type": "OpeningHoursSpecification",
    dayOfWeek: business.openingHours.days,
    opens: business.openingHours.opens,
    closes: business.openingHours.closes,
  }],
  // Alle Gemeinden der Kreise Plön (85) und Ostholstein (36) plus Städte im weiteren Umkreis.
  areaServed: [
    ...[...new Set([...allPloenPlaces.map(shortName), ...allOstholsteinPlaces, ...furtherArea])].map((name) => ({ "@type": "City", name })),
    ...districts.map((name) => ({ "@type": "AdministrativeArea", name })),
  ],
  founder: { "@type": "Person", name: "Dennis Steckel", jobTitle: "Zimmerermeister" },
  knowsAbout: ["Zimmerei", "Dachsanierung", "Energetische Dachsanierung", "Holzweichfaserdämmung", "Dachstuhl", "Gauben", "Holzrahmenbau", "Holzfassaden", "Carports", "Außentreppen", "Innenausbau"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Leistungen",
    itemListElement: services.map((service) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: service.title, url: `${siteUrl}/leistungen/${service.slug}` } })),
  },

  description:
    "Zimmerei-Meisterbetrieb aus Grebin bei Plön: Dachsanierung, energetische Dachsanierung, Dachstühle und Gauben, Holzrahmenbau, Holzfassaden, Carports, Außentreppen und Innenausbau im Kreis Plön, in Kiel und Umgebung.",

};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(businessSchema).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c") }}
        />

        <CookieConsentProvider>
          <SiteMotion />
          <Navbar />

          {children}

          <Footer />

          <CookieBanner />
        </CookieConsentProvider>

        <SpeedInsights />
      </body>
    </html>
  );
}
