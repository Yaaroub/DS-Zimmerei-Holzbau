// src/app/datenschutz/page.jsx
import DatenschutzSection from "@/components/DatenschutzSection";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Datenschutz",
  description: "Datenschutzerklärung von DS Zimmerei & Holzbau mit Informationen zur Verarbeitung personenbezogener Daten.",
  path: "/datenschutz",
});

export default function DatenschutzPage() {
  return (
    <main>
      <DatenschutzSection />
    </main>
  );
}
