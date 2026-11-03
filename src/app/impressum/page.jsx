// src/app/impressum/page.jsx
import ImpressumSection from "@/components/ImpressumSection";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Impressum",
  description: "Impressum von DS Zimmerei & Holzbau mit den Angaben zum Meisterbetrieb und Kontaktmöglichkeiten.",
  path: "/impressum",
});

export default function ImpressumPage() {
  return (
    <main className="min-h-screen bg-[#050505]">
      <ImpressumSection />
    </main>
  );
}
