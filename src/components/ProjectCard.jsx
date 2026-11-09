import Image from "@/components/SmartImage";
import Link from "next/link";

export default function ProjectCard({ project }) {
  const cover = project.images[project.coverIndex || 0];
  return (
    <Link href={`/projekte/${project.slug}`} className="archive-project-card">
      <div className="archive-project-media">
        <Image src={cover.src} alt={cover.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" />
        <span className="archive-project-hover" aria-hidden="true">Objekt sehen ↗</span>
      </div>
      <div className="archive-project-info">
        <small>{project.location || "Schleswig-Holstein"}</small>
        <h3>{project.title}</h3>
      </div>
    </Link>
  );
}
