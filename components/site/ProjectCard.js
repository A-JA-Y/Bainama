import Link from "next/link";
import { Building2, MapPin } from "lucide-react";
import CompareButton from "@/components/compare/CompareButton";
import Img from "@/components/site/Img";
import ShortlistButton from "@/components/site/ShortlistButton";
import { projectPath } from "@/lib/catalog";

/**
 * A project as a card: photo on top with its tags, then the name, the place,
 * a box with the price and the possession date, and one button.
 * The name is the link and it covers the whole card, so the button is only a picture of one.
 */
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
        {location ? (
          <p className="project-card__row project-card__row--place">
            <MapPin size={15} aria-hidden="true" /> {location}
          </p>
        ) : null}
        {kind ? (
          <p className="project-card__row">
            <Building2 size={15} aria-hidden="true" /> {kind}
          </p>
        ) : null}
        <div className="project-card__foot">
          <dl className="project-card__stats">
            <div>
              <dt>Price</dt>
              <dd>{project.price.display}</dd>
            </div>
            {project.possession ? (
              <div>
                <dt>Possession</dt>
                <dd>{project.possession}</dd>
              </div>
            ) : null}
          </dl>
          <span className="btn-outline-orange project-card__cta" aria-hidden="true">
            View details
          </span>
        </div>
      </div>
      <div className="project-card__shortlist">
        <CompareButton slug={project.slug} name={project.name} />
        <ShortlistButton slug={project.slug} name={project.name} />
      </div>
    </article>
  );
}
