/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== "production";
const isPreview = process.env.VERCEL_ENV === "preview";

// Content-Security-Policy: legt fest, woher die Seite Skripte, Bilder und Rahmen laden darf.
// 'unsafe-inline' bei Skripten ist nötig, weil Next.js und die JSON-LD-Daten Inline-Skripte nutzen.
// Externe Quellen: Google Maps (Karte auf der Kontaktseite, erst nach Zustimmung) und Vercel Speed Insights.
// In Vercel-Vorschauen kommt die Vercel-Toolbar dazu.
const vercelLive = isPreview ? " https://vercel.live https://*.pusher.com wss://*.pusher.com https://vercel.com https://assets.vercel.com" : "";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${vercelLive}`,
  `font-src 'self' data:${vercelLive}`,
  `connect-src 'self' https://va.vercel-scripts.com${isDev ? " ws: wss:" : ""}${vercelLive}`,
  `frame-src https://www.google.com https://maps.google.com${vercelLive}`,
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["192.168.178.104"],
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      // Energetische Dachsanierung ist jetzt Teil der Leistung „Dachsanierung“
      { source: "/leistungen/energetische-dachsanierung", destination: "/leistungen/dachsanierung", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Projektfotos ändern sich selten – lange zwischenspeichern
      { source: "/projekte/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
};

export default nextConfig;
