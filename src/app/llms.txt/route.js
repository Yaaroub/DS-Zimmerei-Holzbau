import { business, siteUrl } from "@/lib/business";
import { projects, services } from "@/lib/siteContent";
import { serviceArea, serviceMeta } from "@/lib/serviceMeta";
import { places } from "@/lib/places";
import { furtherArea, kreisOstholstein, kreisPloen } from "@/lib/serviceArea";

export const dynamic = "force-static";

// Kompakte Zusammenfassung für KI-Assistenten (llms.txt-Konvention)
export function GET() {
  const lines = [
    `# ${business.name}`,
    "",
    `> Zimmerei-Meisterbetrieb von Zimmerermeister Dennis Steckel aus ${business.address.addressLocality} bei Plön (Schleswig-Holstein). Schwerpunkte: Dachsanierung, energetische Dachsanierung mit Holzweichfaserdämmung, Dachstühle und Gauben, Holzrahmenbau, Holzfassaden, Carports, Balkone und Außentreppen, Innenausbau und Reparaturen.`,
    "",
    "## Kontakt",
    `- Adresse: ${business.address.streetAddress}, ${business.address.postalCode} ${business.address.addressLocality}`,
    `- Telefon: 0172 975 91 34`,
    `- E-Mail: ${business.email}`,
    `- Einsatzgebiet: ${serviceArea.join(", ")} und Umgebung (Kreis Plön, Kiel)`,
    `- Kontaktformular: ${siteUrl}/kontakt`,
    `- Öffnungszeiten: ${business.openingHours.label}`,
    `- Google-Unternehmensprofil: ${business.mapsUrl} (${business.googleRating.value} Sterne bei ${business.googleRating.count} Bewertungen)`,
    "",
    "## Leistungen",
    ...services.map((service) => `- [${service.title}](${siteUrl}/leistungen/${service.slug}): ${serviceMeta[service.slug]?.short || service.intro}`),
    "",
    "## Referenzprojekte",
    ...projects.map((project) => `- [${project.title}](${siteUrl}/projekte/${project.slug})${project.location ? ` – ${project.location}` : ""}${project.scope ? `: ${project.scope.join("; ")}` : ""}`),
    "",
    "## Einsatzorte",
    ...places.map((place) => `- [Zimmerei in ${place.name}](${siteUrl}/region/${place.slug}): ${place.lead}`),
    "",
    "## Einsatzgebiet im Detail",
    "Gesamter Kreis Plön (alle 85 Gemeinden):",
    ...kreisPloen.map(({ group, places: list }) => `- ${group}: ${list.join(", ")}`),
    "Gesamter Kreis Ostholstein (alle 36 Gemeinden):",
    ...kreisOstholstein.map(({ group, places: list }) => `- ${group}: ${list.join(", ")}`),
    `Außerdem: ${furtherArea.join(", ")} und weitere Orte in Schleswig-Holstein nach Absprache.`,
    "",
    "## Weitere Seiten",
    `- [Über uns](${siteUrl}/ueber-uns)`,
    `- [Region & Karte](${siteUrl}/region)`,
    `- [Ratgeber](${siteUrl}/ratgeber)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
