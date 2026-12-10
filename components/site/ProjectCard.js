import Link from "next/link";
import { Building2, CalendarCheck, MapPin } from "lucide-react";
import CompareButton from "@/components/compare/CompareButton";
import Img from "@/components/site/Img";
import ShortlistButton from "@/components/site/ShortlistButton";
import { projectPath } from "@/lib/catalog";

export default function ProjectCard({ project, eager = false, sizes = "(max-width: 640px) 90vw, (max-width: 1000px) 46vw, 400px", headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  const location = [project.locality, project.city].filter(Boolean).join(", ");
  const kind = [project.typology?.slice(0, 4).join(", "), project.propertyType].filter(Boolean).join(" · ");
  return (
    <article className="project-card">
      <div className="project-card__media">
        <Img src={project.images.hero} alt="" fill sizes={sizes} quality={60} loading={eager ? "eager" : "lazy"} />
      </div>
      <div className="project-card__badges">
        {project.status ? <span className="badge badge--sale">{project.status}</span> : null}
        {project.featured ? <span className="badge badge--featured">Featured</span> : null}
      </div>
      <div className="project-card__body">
        <Heading className="project-card__title">
          <Link href={projectPath(project)}>{project.name}</Link>
        </Heading>
        <p className="project-card__price">{project.price.display}</p>
        {location ? (
          <p className="project-card__row">
            <MapPin size={15} aria-hidden="true" /> {location}
          </p>
        ) : null}
        {kind ? (
          <p className="project-card__row">
            <Building2 size={15} aria-hidden="true" /> {kind}
          </p>
        ) : null}
        {project.possession ? (
          <p className="project-card__row">
            <CalendarCheck size={15} aria-hidden="true" /> Possession: {project.possession}
          </p>
        ) : null}
      </div>
      <div className="project-card__shortlist">
        <CompareButton slug={project.slug} name={project.name} />
        <ShortlistButton slug={project.slug} name={project.name} />
      </div>
    </article>
  );
}
