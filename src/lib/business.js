// Datum der letzten inhaltlichen Überarbeitung (für die Sitemap) – bei Textänderungen anpassen.
export const contentUpdated = "2026-11-13";

export const siteUrl = "https://ds-zimmerei-holzbau.de";

export const business = {
  name: "DS Zimmerei & Holzbau",
  telephone: "+491729759134",
  email: "kontakt@ds-zimmerei-holzbau.de",
  address: {
    streetAddress: "Behler Weg 11",
    postalCode: "24329",
    addressLocality: "Grebin",
    addressRegion: "Schleswig-Holstein",
    addressCountry: "DE",
  },
  // Google-Unternehmensprofil (geprüft: cid entspricht Knowledge-Graph-ID /g/11yqc1t99r).
  mapsUrl: "https://www.google.com/maps?cid=3247792459599548303",
  // Koordinaten und Öffnungszeiten wie im Google-Unternehmensprofil – bei Änderungen dort auch hier anpassen.
  geo: { latitude: 54.1945805, longitude: 10.4861031 },
  openingHours: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "07:00", closes: "17:00", label: "Mo–Fr 7–17 Uhr" },
  // Stand der Google-Bewertungen (manuell gepflegt, zuletzt geprüft am 16.11.2026).
  googleRating: { value: "5,0", count: 12 },
  serviceAreaText:
    "Schleswig-Holstein – u.a. Kiel, Lübeck, Plön, Rendsburg, Neumünster, Elmshorn, Norderstedt & Umgebung",
};

// Angaben für die Datenschutzerklärung (/datenschutz).
// Felder mit null erscheinen dort als markierter Platzhalter „Bitte ergänzen“ – vor dem Livegang ausfüllen.
export const privacy = {
  updated: "16. November 2026",
  // Versand und Empfang der Formular-Mails über IONOS (SMTP-Server und Postfach kontakt@…).
  mailProvider: "IONOS SE, Elgendorfer Str. 57, 56410 Montabaur",
  // Aufbewahrung von Anfragen ohne Auftrag in Monaten (Datenminimierung: so kurz wie vertretbar).
  inquiryRetentionMonths: 6,
};

export const socialProfiles = [
  { label: "Instagram", href: "https://www.instagram.com/dennis.steckel/" },
  { label: "Facebook", href: "https://www.facebook.com/share/1CAasiKx7k/" },
];
