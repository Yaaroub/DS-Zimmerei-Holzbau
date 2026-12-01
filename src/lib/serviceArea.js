// Einsatzgebiet: alle Städte und Gemeinden im Kreis Plön (Stand Wikipedia, 85 Gemeinden),
// dazu die Städte im weiteren Umkreis. Wird auf /region, in den strukturierten Daten und in llms.txt genutzt.

export const kreisPloen = [
  { group: "Amtsfreie Städte und Gemeinden", places: ["Plön", "Preetz", "Schwentinental", "Ascheberg (Holstein)", "Bösdorf (Holstein)"] },
  { group: "Amt Großer Plöner See", places: ["Grebin", "Dersau", "Dörnick", "Kalübbe", "Lebrade", "Nehmten", "Rantzau", "Rathjensdorf", "Wittmoldt"] },
  { group: "Amt Preetz-Land", places: ["Barmissen", "Boksee", "Bothkamp", "Großbarkau", "Honigsee", "Kirchbarkau", "Klein Barkau", "Kühren", "Lehmkuhlen", "Löptin", "Nettelsee", "Pohnsdorf", "Postfeld", "Rastorf", "Schellhorn", "Wahlstorf", "Warnau"] },
  { group: "Amt Bokhorst-Wankendorf", places: ["Belau", "Bönebüttel", "Großharrie", "Rendswühren", "Ruhwinkel", "Schillsdorf", "Stolpe", "Tasdorf", "Wankendorf"] },
  { group: "Amt Lütjenburg", places: ["Lütjenburg", "Behrensdorf (Ostsee)", "Blekendorf", "Dannau", "Giekau", "Helmstorf", "Högsdorf", "Hohenfelde", "Hohwacht (Ostsee)", "Kirchnüchel", "Klamp", "Kletkamp", "Panker", "Schwartbuck", "Tröndel"] },
  { group: "Amt Selent/Schlesen", places: ["Selent", "Dobersdorf", "Fargau-Pratjau", "Lammershagen", "Martensrade", "Mucheln", "Schlesen"] },
  { group: "Amt Probstei", places: ["Schönberg (Holstein)", "Laboe", "Probsteierhagen", "Barsbek", "Bendfeld", "Brodersdorf", "Fahren", "Fiefbergen", "Höhndorf", "Köhn", "Krokau", "Krummbek", "Lutterbek", "Passade", "Prasdorf", "Stakendorf", "Stein", "Stoltenberg", "Wendtorf", "Wisch"] },
  { group: "Amt Schrevenborn", places: ["Heikendorf", "Mönkeberg", "Schönkirchen"] },
];

// Kreis Ostholstein (36 Gemeinden). Bosau gehört zum Kreis Ostholstein, wird aber vom Amt Großer Plöner See verwaltet.
export const kreisOstholstein = [
  { group: "Amtsfreie Städte und Gemeinden", places: ["Eutin", "Malente", "Bad Schwartau", "Neustadt in Holstein", "Oldenburg in Holstein", "Heiligenhafen", "Fehmarn", "Ahrensbök", "Dahme", "Grömitz", "Grube", "Kellenhusen", "Ratekau", "Scharbeutz", "Stockelsdorf", "Süsel", "Timmendorfer Strand"] },
  { group: "Amt Großer Plöner See", places: ["Bosau"] },
  { group: "Amt Ostholstein-Mitte", places: ["Schönwalde am Bungsberg", "Altenkrempe", "Kasseedorf", "Schashagen", "Sierksdorf"] },
  { group: "Amt Lensahn", places: ["Lensahn", "Beschendorf", "Damlos", "Harmsdorf", "Kabelhorst", "Manhagen", "Riepsdorf"] },
  { group: "Amt Oldenburg-Land", places: ["Göhl", "Gremersdorf", "Großenbrode", "Heringsdorf", "Neukirchen", "Wangels"] },
];

export const allOstholsteinPlaces = kreisOstholstein.flatMap(({ places }) => places);

// Städte und Orte außerhalb der Kreise Plön und Ostholstein, in denen wir arbeiten bzw. gearbeitet haben.
export const furtherArea = [
  "Kiel", "Lübeck", "Rendsburg", "Neumünster", "Molfsee", "Stocksee", "Flintbek", "Kronshagen", "Bad Segeberg",
];

export const districts = ["Kreis Plön", "Kreis Ostholstein", "Kreis Rendsburg-Eckernförde", "Kreis Segeberg", "Schleswig-Holstein"];

export const allPloenPlaces = kreisPloen.flatMap(({ places }) => places);

// Kurzform ohne Zusätze wie „(Holstein)“ – für Fließtext und Suchbegriffe.
export const shortName = (name) => name.replace(/\s*\((Holstein|Ostsee)\)/, "");

// Suchbegriffe: Leistungen und Orte, nach denen Kunden tatsächlich suchen.
// Bewusst ohne „Dachdecker“ (eigenes zulassungspflichtiges Handwerk).
export const serviceKeywords = [
  "Zimmerei", "Zimmermann", "Zimmerer", "Zimmerermeister", "Holzbau", "Meisterbetrieb Zimmerei",
  "Dachsanierung", "energetische Dachsanierung", "Dach sanieren", "Dach dämmen", "Dachdämmung",
  "Aufsparrendämmung", "Zwischensparrendämmung", "Holzfaserdämmung", "Dach neu eindecken", "Dachfenster einbauen",
  "Dachstuhl", "Dachstuhl sanieren", "Dachstuhl erneuern", "Gaube", "Gaube nachrüsten", "Dachgaube", "Schleppgaube",
  "Dachausbau", "Dachgeschossausbau", "Holzrahmenbau", "Holzhaus", "Anbau aus Holz", "Holzfassade",
  "Fassadenverkleidung Holz", "Giebelverkleidung", "Carport Holz", "Carport mit Geräteschuppen",
  "Terrassenüberdachung", "Holzterrasse", "Vordach", "Holzbalkon", "Balkonsanierung", "Außentreppe Holz",
  "Innenausbau", "Trockenbau", "Dachreparatur", "Sturmschaden Dach",
];

export const placeKeywords = ["Plön", "Grebin", "Preetz", "Eutin", "Ostholstein", "Kiel", "Lübeck", "Rendsburg", "Neumünster", "Kreis Plön", "Schleswig-Holstein"];
