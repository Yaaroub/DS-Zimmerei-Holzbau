
import { projects, services, siteUrl } from "@/lib/siteContent";
import { guides } from "@/lib/guides";
import { places } from "@/lib/places";
import { contentUpdated } from "@/lib/business";

const staticRoutes = [
  "/",
  "/leistungen",
  "/projekte",
  "/ueber-uns",
  "/region",
  "/ratgeber",
  "/kontakt",
  "/impressum",
  "/datenschutz",
];
// Impressum/Datenschutz bleiben drin, haben aber die niedrigste Priorität.

export default function sitemap() {
  const routes = [...staticRoutes, ...services.map(({ slug }) => `/leistungen/${slug}`), ...projects.map(({ slug }) => `/projekte/${slug}`), ...guides.map(({ slug }) => `/ratgeber/${slug}`), ...places.map(({ slug }) => `/region/${slug}`)];
  const projectImages = new Map(projects.map((project) => [
    `/projekte/${project.slug}`,
    project.images.map(({ src }) => new URL(src, siteUrl).toString()),
  ]));
  const lastModified = new Date(contentUpdated);
  return routes.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    lastModified,
    changeFrequency: path === "/" ? "monthly" : "yearly",
    priority: path === "/" ? 1 : path.startsWith("/leistungen") || path.startsWith("/region/") ? 0.9 : path.startsWith("/projekte/") ? 0.7 : 0.8,
    ...(projectImages.has(path) ? { images: projectImages.get(path) } : {}),
  }));
}
