import { business, siteUrl } from "./business";

// Google zeigt etwa 155–160 Zeichen – längere Beschreibungen sauber am Satz- bzw. Wortende kürzen.
export function snippet(text, max = 158) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sentence = cut.lastIndexOf(". ");
  if (sentence > max * 0.6) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:–-]$/, "")} …`;
}

export function pageMetadata({ title, description: rawDescription, path, image = "/og-image.jpg", imageAlt, keywords, absoluteTitle = false }) {
  const description = snippet(rawDescription);
  const fullTitle = title.includes("DS Zimmerei") ? title : `${title} | ${business.name}`;
  const imageDescription = imageAlt || `${business.name} – Meisterbetrieb in Schleswig-Holstein`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: business.name,
      locale: "de_DE",
      type: "website",
      images: [{ url: image, alt: imageDescription }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export function breadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: new URL(path, siteUrl).toString(),
    })),
  };
}
