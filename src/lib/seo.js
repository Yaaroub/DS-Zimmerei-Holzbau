import { business, siteUrl } from "./business";

export function pageMetadata({ title, description, path, image = "/og-image.jpg", imageAlt }) {
  const fullTitle = title.includes(business.name) ? title : `${title} | ${business.name}`;
  const imageDescription = imageAlt || `${business.name} – Meisterbetrieb in Schleswig-Holstein`;

  return {
    title,
    description,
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
