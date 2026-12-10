import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AddToCompare, CompareFromStore, CompareSync, RemoveFromCompare } from "@/components/compare/CompareControls";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import Img from "@/components/site/Img";
import ShortlistButton from "@/components/site/ShortlistButton";
import { projectPath } from "@/lib/catalog";
import { COMPARE_MAX, parseCompareParam } from "@/lib/compare";
import { formatDate, plural } from "@/lib/format";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Compare projects side by side";
const DESCRIPTION = `Put up to ${COMPARE_MAX} projects next to each other: price, size, possession date, RERA number, amenities and what is nearby.`;

// One page per combination of projects: for people, not for search engines.
export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/compare", robots: { index: false, follow: true } });

const AMENITY_LIMIT = 10;
const NEARBY_LIMIT = 5;

function List({ items }) {
  return (
    <ul className="cmp-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Each row: a label and what to show for one project. A row is left out when no project has it. */
function rowsFor(projects) {
  const prices = projects.map((project) => project.price?.from).filter(Boolean);
  const lowest = prices.length > 1 && new Set(prices).size > 1 ? Math.min(...prices) : null;
  return [
    {
      label: "Starting price",
      has: (project) => project.price?.display,
      cell: (project) => (
        <>
          <strong className="cmp-price">{project.price.display}</strong>
          {lowest && project.price.from === lowest ? <span className="badge badge--featured">Lowest here</span> : null}
          {project.price.asOf ? <small>Price checked {formatDate(project.price.asOf)}</small> : null}
        </>
      ),
    },
    { label: "Rate", has: (project) => project.price?.perSqft, cell: (project) => project.price.perSqft },
    {
      label: "Location",
      has: (project) => project.locality || project.city,
      cell: (project) => [project.locality, project.city].filter(Boolean).join(", "),
    },
    {
      label: "Developer",
      has: (project) => project.developer?.name,
      cell: (project) => (project.developer.slug ? <Link href={`/developers/${project.developer.slug}`}>{project.developer.name}</Link> : project.developer.name),
    },
    { label: "Type", has: (project) => project.propertyType || project.category, cell: (project) => [project.propertyType, project.category].filter(Boolean).join(" · ") },
    { label: "Homes offered", has: (project) => project.typology?.length, cell: (project) => project.typology.join(", ") },
    { label: "Sizes", has: (project) => project.carpetArea, cell: (project) => project.carpetArea },
    { label: "Status", has: (project) => project.status, cell: (project) => <span className="badge badge--sale">{project.status}</span> },
    { label: "Possession", has: (project) => project.possession, cell: (project) => project.possession },
    {
      label: "RERA",
      has: (project) => project.rera?.length,
      cell: (project) => <List items={project.rera.map((item) => [item.number, item.authority].filter(Boolean).join(" · "))} />,
    },
    { label: "Land area", has: (project) => project.landArea, cell: (project) => project.landArea },
    { label: "Towers", has: (project) => project.towers, cell: (project) => project.towers },
    { label: "Homes in all", has: (project) => project.units, cell: (project) => project.units },
    { label: "Floors", has: (project) => project.floors, cell: (project) => project.floors },
    {
      label: "Options and prices",
      has: (project) => project.configurations?.length,
      cell: (project) => (
        <ul className="cmp-list cmp-list--plain">
          {project.configurations.map((item, index) => (
            <li key={`${item.type}-${index}`}>
              <strong>{item.type}</strong>
              {item.size ? <span>{item.size}</span> : null}
              {item.price ? <span>{item.price}</span> : null}
            </li>
          ))}
        </ul>
      ),
    },
    { label: "Payment plan", has: (project) => project.paymentPlan, cell: (project) => project.paymentPlan },
    {
      label: "Amenities",
      has: (project) => project.amenities?.length,
      cell: (project) => (
        <>
          <List items={project.amenities.slice(0, AMENITY_LIMIT)} />
          {project.amenities.length > AMENITY_LIMIT ? <small>and {project.amenities.length - AMENITY_LIMIT} more</small> : null}
        </>
      ),
    },
    {
      label: "Nearby",
      has: (project) => project.nearby?.length,
      cell: (project) => <List items={project.nearby.slice(0, NEARBY_LIMIT).map((item) => [item.place, item.distance].filter(Boolean).join(": "))} />,
    },
  ].filter((row) => projects.some((project) => row.has(project)));
}

export default async function ComparePage({ searchParams }) {
  const { p } = await searchParams;
  const wanted = parseCompareParam(p);
  const all = await getProjects();
  const projects = wanted.map((slug) => all.find((project) => project.slug === slug)).filter(Boolean);
  const slugs = projects.map((project) => project.slug);
  const options = all
    .filter((project) => !slugs.includes(project.slug))
    .map(({ slug, name, city }) => ({ slug, name, city }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const rows = rowsFor(projects);

  return (
    <section className="compare-page">
      <div className="container">
        <Breadcrumbs items={[{ name: "Compare projects", path: "/compare" }]} />
        <div className="map-page__head">
          <div>
            <h1>Compare projects</h1>
            <p className="muted">
              {projects.length > 1
                ? `${plural(projects.length, "project")} side by side. Share this page's address to show someone the same comparison.`
                : `Put up to ${COMPARE_MAX} projects side by side: price, sizes, possession, RERA and amenities.`}
            </p>
          </div>
          {projects.length ? <AddToCompare slugs={slugs} options={options} label={projects.length === 1 ? "Add a project to compare with" : "Add another"} /> : null}
        </div>

        {projects.length ? (
          <>
            <CompareSync items={projects.map(({ slug, name }) => ({ slug, name }))} />
            <div className="table-wrap cmp-wrap">
              <table className={`cmp-table cmp-table--${projects.length}`}>
                <caption className="visually-hidden">Comparison of {projects.map((project) => project.name).join(", ")}</caption>
                <thead>
                  <tr>
                    <td />
                    {projects.map((project) => (
                      <th key={project.slug} scope="col">
                        <div className="cmp-head">
                          <div className="cmp-head__media">{project.images?.hero ? <Img src={project.images.hero} alt="" fill sizes="(max-width: 640px) 60vw, 340px" quality={60} loading="eager" /> : null}</div>
                          <RemoveFromCompare slug={project.slug} name={project.name} slugs={slugs} />
                          <Link className="cmp-head__name" href={projectPath(project)}>
                            {project.name}
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      {projects.map((project) => (
                        <td key={project.slug}>{row.has(project) ? row.cell(project) : <span className="cmp-none">Not published</span>}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">
                      <span className="visually-hidden">Next step</span>
                    </th>
                    {projects.map((project) => (
                      <td key={project.slug}>
                        <div className="cmp-actions">
                          <Link className="btn btn--gold btn--sm" href={projectPath(project)}>
                            View project <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                          <ShortlistButton slug={project.slug} name={project.name} />
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="map-note">
              Prices and dates are the developer&apos;s published figures as recorded on Bainama; taxes and charges are extra. Confirm them on the project page before you decide.
            </p>
            <div className="card card--tint" style={{ marginTop: 28 }}>
              <h2>Want these compared on the ground?</h2>
              <p className="muted small" style={{ margin: "6px 0 12px" }}>
                An advisor can share current price sheets for these projects and arrange the site visits in one trip.
              </p>
              <Link className="btn btn--gold" href="/contact">
                Talk to an advisor
              </Link>
            </div>
          </>
        ) : (
          <CompareFromStore>
            <div className="empty-state">
              <h2>Nothing picked to compare yet</h2>
              <p>Use the compare button (the scales) on any project, or choose a project here to start. You can compare up to {COMPARE_MAX} at a time.</p>
              <AddToCompare slugs={[]} options={options} label="Start with" />
              <p style={{ marginTop: 16 }}>
                <Link className="btn btn--outline" href="/projects">
                  Browse projects
                </Link>
              </p>
            </div>
          </CompareFromStore>
        )}
      </div>
    </section>
  );
}
