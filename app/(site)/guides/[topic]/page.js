import { Fragment } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CalendarClock, ExternalLink } from "lucide-react";
import FaqList from "@/components/site/FaqList";
import Img from "@/components/site/Img";
import LeadForm from "@/components/site/LeadForm";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import { GUIDES, OFFICIAL, getGuide } from "@/data/content/guides";
import { placePhoto } from "@/data/content/photos";
import { formatDate, keepUnits } from "@/lib/format";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const dynamicParams = false;

/** Guides that end with the projects they talk about. */
const GUIDE_PROJECT_CITIES = {
  "yamuna-expressway": ["Yamuna Expressway"],
  "jewar-airport-property": ["Yamuna Expressway"],
};

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ topic: guide.slug }));
}

export async function generateMetadata({ params }) {
  const { topic } = await params;
  const guide = getGuide(topic);
  if (!guide) return {};
  return {
    ...pageMetadata({
      title: guide.title,
      description: guide.answer.split(/(?<=\.)\s/)[0],
      path: `/guides/${guide.slug}`,
      image: placePhoto(guide.photo)?.src,
      type: "article",
    }),
  };
}

function initials(name) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Units kept on one line, and the UP RERA address made a link, so "up-rera.in" never splits at its hyphen. */
function withLinks(text) {
  const parts = keepUnits(text).split("up-rera.in");
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 ? (
        <a className="nowrap" href="https://www.up-rera.in/" target="_blank" rel="noopener noreferrer">
          up-rera.in
        </a>
      ) : null}
    </Fragment>
  ));
}

export default async function GuidePage({ params }) {
  const { topic } = await params;
  const guide = getGuide(topic);
  if (!guide) notFound();
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  const author = settings.advisors[0] || null;
  const cities = GUIDE_PROJECT_CITIES[guide.slug];
  const related = cities ? projects.filter((project) => cities.includes(project.city)) : [];
  const sources = guide.sources.map((key) => OFFICIAL[key]).filter(Boolean);
  const others = GUIDES.filter((item) => item.slug !== guide.slug);

  return (
    <>
      <PageHero
        crumbs={[
          { name: "Guides", path: "/guides" },
          { name: guide.title, path: `/guides/${guide.slug}` },
        ]}
        title={guide.title}
        photo={placePhoto(guide.photo)}
        meta={[{ icon: <CalendarClock size={16} aria-hidden="true" />, text: `Updated ${formatDate(guide.updated)}` }]}
      />

      <section className="section section--tight">
        <div className="container content-grid">
          <article>
            <div className="answer-box">
              <strong>The short answer</strong>
              {withLinks(guide.answer)}
            </div>

            <div className="byline">
              {author?.photo ? (
                <Img src={author.photo} alt="" width={44} height={44} className="byline__avatar" quality={75} />
              ) : (
                <span className="byline__avatar" aria-hidden="true">
                  {author ? initials(author.name) : "B"}
                </span>
              )}
              <span>
                By <strong>{author ? author.name : "the Bainama team"}</strong>
                {author?.role ? `, ${author.role}` : ""} · <span className="nowrap">Updated {formatDate(guide.updated)}</span>
              </span>
            </div>

            <div className="prose">
              {guide.sections.map((section) => (
                <section key={section.heading}>
                  <h2>{section.heading}</h2>
                  {section.body?.map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{withLinks(paragraph)}</p>
                  ))}
                  {section.steps ? (
                    <ol className="steps">
                      {section.steps.map((step) => (
                        <li key={step.slice(0, 40)}>{withLinks(step)}</li>
                      ))}
                    </ol>
                  ) : null}
                  {section.bullets ? (
                    <ul>
                      {section.bullets.map((item) => (
                        <li key={item.slice(0, 40)}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>

            {sources.length ? (
              <aside className="sources" aria-labelledby="sources-title">
                <h2 id="sources-title">Official sources</h2>
                <ul>
                  {sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer">
                        {source.label} <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}

            {guide.faqs?.length ? (
              <div className="hub-block">
                <h2>Frequently asked questions</h2>
                <FaqList faqs={guide.faqs} />
              </div>
            ) : null}

            {related.length ? (
              <div className="hub-block">
                <h2>Projects on the Yamuna Expressway</h2>
                <div className="project-grid project-grid--two">
                  {related.map((project) => (
                    <ProjectCard key={project.slug} project={project} sizes="(max-width: 640px) 90vw, (max-width: 1000px) 46vw, 420px" />
                  ))}
                </div>
              </div>
            ) : null}

            {guide.feeds ? (
              <Link className="next-link" href={guide.feeds.href}>
                <span>Next</span>
                <strong>{guide.feeds.label}</strong>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            ) : null}
          </article>

          <aside className="content-grid__aside">
            <div className="card">
              <h2>Ask an advisor</h2>
              <p className="muted small" style={{ margin: "6px 0 14px" }}>
                Questions about a specific property? We will call you back.
              </p>
              <LeadForm source="contact" submitLabel="Request a call back" messageLabel="Your question (optional)" />
            </div>
            <nav className="card card--tint" aria-label="More guides">
              <h2>More guides</h2>
              <ul className="link-list">
                {others.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/guides/${item.slug}`}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </section>
    </>
  );
}
