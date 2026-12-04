import Link from "next/link";
import FaqList from "@/components/site/FaqList";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import { UPCOMING_STATUSES, projectPath } from "@/lib/catalog";
import { formatDate, keepUnits, plural } from "@/lib/format";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Upcoming projects in Noida and beyond: launch tracker";
const DESCRIPTION =
  "Pre-launch, EOI and newly launched projects tracked in one table: developer, location, status, the developer's published starting price, possession and RERA registration.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/projects/upcoming" });

const FAQS = [
  {
    q: "Is it safe to pay an EOI for a pre-launch project?",
    a: "Only pay what you can get back. Before a project is registered with RERA it cannot legally be advertised, booked or sold, so an expression of interest should be refundable in writing. Once the project is registered, check the number on the state RERA portal before you sign an application form.",
  },
  {
    q: "How often is this tracker updated?",
    a: "Whenever a developer changes a project's status, price or RERA details we update the project page and this table. Each project shows the date its price was recorded.",
  },
  {
    q: "Why are some prices shown as 'on request'?",
    a: "Some developers do not publish prices before launch. We show a price only when the developer has published one, and never estimate it ourselves.",
  },
  {
    q: "Which projects count as upcoming?",
    a: "Projects that the developer lists as pre-launch, open for expressions of interest (EOI) or newly launched. Projects under construction or ready to move are on the main projects page.",
  },
];

/** Registration numbers as published; "Applied for" only when the developer says so. */
function reraStatus(project) {
  if (project.rera?.length) return project.rera.map((item) => item.number).join(", ");
  return /under process|applied|awaited/i.test(project.reraNote || "") ? "Applied for, number awaited" : "Not published";
}

const ORDER = Object.fromEntries(UPCOMING_STATUSES.map((status, index) => [status, index]));

export default async function UpcomingPage() {
  const projects = (await getProjects())
    .filter((project) => UPCOMING_STATUSES.includes(project.status))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.name.localeCompare(b.name));
  const lastChecked = projects.map((project) => project.price?.asOf || "").sort().pop();

  return (
    <>
      <PageHero
        crumbs={[
          { name: "Projects", path: "/projects" },
          { name: "Upcoming projects", path: "/projects/upcoming" },
        ]}
        title={TITLE}
        lede={`${plural(projects.length, "project")} in pre-launch, EOI or new-launch stage. Prices are the developer's own, with the date we recorded them; RERA status is shown as published.`}
        meta={lastChecked ? [{ text: `Prices last recorded ${formatDate(lastChecked)}` }] : []}
      />

      <section className="section section--tight">
        <div className="container">
          {projects.length ? (
            <>
            <div className="table-wrap">
              <table className="data-table data-table--wide data-table--stack tracker">
                <thead>
                  <tr>
                    <th scope="col">Project</th>
                    <th scope="col">Location</th>
                    <th scope="col">Status</th>
                    <th scope="col">Starting price</th>
                    <th scope="col">Possession</th>
                    <th scope="col">RERA</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.slug}>
                      <th scope="row">
                        <Link href={projectPath(project)}>{project.name}</Link>
                        <span className="tracker__dev">{project.developer?.name}</span>
                      </th>
                      <td data-label="Location">{[project.locality, project.city].filter(Boolean).join(", ")}</td>
                      <td data-label="Status">
                        <span className="badge badge--sale">{project.status}</span>
                      </td>
                      <td data-label="Starting price" className="tracker__price">
                        <span>
                          {project.price?.from ? keepUnits(project.price.display) : "On request"}
                          {project.price?.asOf && project.price?.from ? <span className="tracker__dev">as of {formatDate(project.price.asOf)}</span> : null}
                        </span>
                      </td>
                      <td data-label="Possession">{project.possession || "Not announced"}</td>
                      <td data-label="RERA" className="tracker__rera">
                        {reraStatus(project)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="table-note">Status and prices as published by each developer. Confirm the RERA number on the state portal before paying.</p>
            </>
          ) : (
            <div className="empty-state">
              <h2>No upcoming projects right now</h2>
              <p>New launches appear here as soon as we add them. See all projects in the meantime.</p>
            </div>
          )}

          {projects.length ? (
            <>
              <h2 className="tracker-cards__title">{projects.length === 1 ? "The project in detail" : `The ${projects.length} projects in detail`}</h2>
              <div className="project-grid">
                {projects.map((project) => (
                  <ProjectCard key={project.slug} project={project} headingLevel={3} />
                ))}
              </div>
            </>
          ) : null}
        </div>
      </section>

      <section className="section section--soft">
        <div className="container" style={{ maxWidth: 900 }}>
          <h2>About pre-launch and EOI projects</h2>
          <FaqList faqs={FAQS} />
          <p style={{ marginTop: 20 }}>
            <Link className="text-link" href="/guides/check-up-rera">
              How to check a UP RERA number
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
