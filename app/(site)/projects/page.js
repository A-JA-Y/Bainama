import Link from "next/link";
import { ArrowRight, Sparkles, X } from "lucide-react";
import PropertyMap from "@/components/map/PropertyMap";
import FaqList from "@/components/site/FaqList";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import { CITIES, PROJECT_STATUSES, bhkOptions, citySlug, developersFrom, filterProjects } from "@/lib/catalog";
import { formatInr, plural, slugify } from "@/lib/format";
import { getProjects } from "@/lib/projects";
import { mapPins } from "@/lib/search-index";
import { pageMetadata } from "@/lib/seo";

const TITLE = "New projects in Noida, Greater Noida and other cities";
const DESCRIPTION =
  "New residential projects with the developer's published price, its date, the RERA status and possession date: Noida, Greater Noida and the Yamuna Expressway first, plus projects in Mumbai, Pune, Bengaluru and more.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/projects" });

const FILTER_KEYS = ["q", "city", "type", "bhk", "status", "developer"];

const FAQS = [
  {
    q: "How do I check whether a new project is RERA registered?",
    a: "Look the project up on the state RERA portal (UP RERA for Noida, Greater Noida and the Yamuna Expressway) using the registration number shown on the project page. Our guide on checking a UP RERA number walks through it step by step.",
  },
  {
    q: "What do pre-launch, EOI and new launch mean?",
    a: "Pre-launch means the developer is taking interest before the project is formally launched, often before RERA registration is issued. EOI (expression of interest) is a refundable or adjustable amount paid to register interest. A new launch has been formally launched and should carry a RERA registration number. Under the RERA Act a project cannot be advertised, booked or sold before it is registered, so ask for the number before paying anything that is not refundable.",
  },
  {
    q: "Are the prices on Bainama final?",
    a: "No. Each project shows the price as the developer published it, with the date we recorded it. Developers revise prices, and GST, stamp duty, registration and preferential location charges are usually extra. Ask for the current price sheet before you book.",
  },
  {
    q: "What is the difference between carpet area and super built-up area?",
    a: "Carpet area is the usable floor area inside the walls of the flat. Super built-up area adds the walls, balconies and a share of common areas such as lobbies and the clubhouse, so it is larger. RERA requires flats to be sold on carpet area, so compare prices on that basis.",
  },
  {
    q: "Can NRIs buy these projects?",
    a: "Yes. Non-resident Indians and overseas citizens of India can buy residential and commercial property in India; agricultural land, plantations and farmhouses are excluded. Payments must come through normal banking channels, such as an NRE or NRO account.",
  },
];

function one(value) {
  return Array.isArray(value) ? value[0] : value || "";
}

export default async function ProjectsPage({ searchParams }) {
  const params = await searchParams;
  const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, one(params[key]).slice(0, 80)]));
  const projects = await getProjects();
  const results = filterProjects(projects, filters);
  const developers = developersFrom(projects);
  const cities = CITIES.filter((city) => projects.some((project) => project.city === city.name));
  const types = [...new Set(projects.map((project) => project.propertyType).filter(Boolean))];
  const statuses = PROJECT_STATUSES.filter((status) => projects.some((project) => project.status === status));
  const bhks = bhkOptions(projects);
  const active = FILTER_KEYS.filter((key) => filters[key]);
  const pins = mapPins({ projects: results });
  const labelFor = {
    q: (value) => `“${value}”`,
    city: (value) => cities.find((city) => city.slug === value)?.name || value,
    type: (value) => types.find((type) => slugify(type) === value) || value,
    bhk: (value) => bhks.find((item) => slugify(item) === value) || value,
    status: (value) => statuses.find((status) => slugify(status) === value) || value,
    developer: (value) => developers.find((developer) => developer.slug === value)?.name || value,
  };
  const without = (key) => {
    const next = new URLSearchParams();
    active.filter((item) => item !== key).forEach((item) => next.set(item, filters[item]));
    const query = next.toString();
    return query ? `/projects?${query}` : "/projects";
  };

  // Starting prices by city, from the developer's published "from" price.
  const priceRows = cities
    .map((city) => {
      const inCity = projects.filter((project) => project.city === city.name);
      const prices = inCity.map((project) => project.price?.from).filter(Boolean);
      return { city, count: inCity.length, lowest: prices.length ? Math.min(...prices) : null, priced: prices.length };
    })
    .filter((row) => row.count);

  return (
    <>
      <PageHero
        crumbs={[{ name: "Projects", path: "/projects" }]}
        title={TITLE}
        lede={`${plural(projects.length, "project")} from ${plural(developers.length, "developer")}. Each shows the price the developer published and the date we recorded it, the RERA status and the possession date, so you can compare before a site visit.`}
      />

      <section className="section section--tight">
        <div className="container">
          <form className="filter-bar" action="/projects" method="get" role="search" aria-label="Filter projects">
            <div className="field field--grow">
              <label htmlFor="f-q">Search</label>
              <input id="f-q" name="q" type="search" defaultValue={filters.q} placeholder="Project, developer or locality" />
            </div>
            <div className="field">
              <label htmlFor="f-city">City</label>
              <select id="f-city" name="city" defaultValue={filters.city}>
                <option value="">All cities</option>
                {cities.map((city) => (
                  <option key={city.slug} value={city.slug}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-type">Type</label>
              <select id="f-type" name="type" defaultValue={filters.type}>
                <option value="">Any type</option>
                {types.map((type) => (
                  <option key={type} value={slugify(type)}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-bhk">Configuration</label>
              <select id="f-bhk" name="bhk" defaultValue={filters.bhk}>
                <option value="">Any</option>
                {bhks.map((item) => (
                  <option key={item} value={slugify(item)}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-status">Status</label>
              <select id="f-status" name="status" defaultValue={filters.status}>
                <option value="">Any status</option>
                {statuses.map((status) => (
                  <option key={status} value={slugify(status)}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-developer">Developer</label>
              <select id="f-developer" name="developer" defaultValue={filters.developer}>
                <option value="">Any developer</option>
                {[...developers]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((developer) => (
                    <option key={developer.slug} value={developer.slug}>
                      {developer.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="filter-bar__actions">
              <button type="submit" className="btn btn--gold">
                Show projects
              </button>
            </div>
          </form>

          <div className="results-meta">
            <p aria-live="polite">
              {active.length ? `${plural(results.length, "project")} match your filters` : `All ${plural(projects.length, "project")}`}
            </p>
            {active.length ? (
              <div className="chip-row">
                {active.map((key) => (
                  <Link key={key} className="chip" href={without(key)} aria-label={`Remove filter ${labelFor[key](filters[key])}`}>
                    {labelFor[key](filters[key])} <X size={14} aria-hidden="true" />
                  </Link>
                ))}
                <Link className="text-link" href="/projects">
                  Clear all
                </Link>
              </div>
            ) : (
              <div className="chip-row">
                <Link className="text-link" href="/search">
                  <Sparkles size={16} aria-hidden="true" /> Or just ask: search by question
                </Link>
                <Link className="text-link" href="/projects/upcoming">
                  Upcoming projects tracker <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          {results.length ? (
            <div className="project-grid">
              {results.map((project, index) => (
                <ProjectCard key={project.slug} project={project} eager={index < 3} headingLevel={2} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No projects match these filters</h2>
              <p>Try removing a filter, or tell us what you are looking for and an advisor will suggest options.</p>
              <div className="chip-row" style={{ justifyContent: "center", marginTop: 16 }}>
                <Link className="btn btn--outline" href="/projects">
                  Show all projects
                </Link>
                <Link className="btn btn--gold" href="/contact">
                  Talk to an advisor
                </Link>
              </div>
            </div>
          )}

          {pins.length ? (
            <div className="hub-block" id="map">
              <h2>{active.length ? "These projects on the map" : "Projects on the map"}</h2>
              <PropertyMap pins={pins} className="map-box--wide" label="Map of these projects" />
              <p className="map-note">Pins show the locality, not the exact plot. Select a pin to open the project.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section--soft">
        <div className="container grid-2">
          <div>
            <h2>Starting prices by city</h2>
            <p className="muted">The lowest starting price published by a developer in each city, as recorded on Bainama.</p>
            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">City</th>
                    <th scope="col">Projects</th>
                    <th scope="col">Lowest starting price</th>
                  </tr>
                </thead>
                <tbody>
                  {priceRows.map((row) => (
                    <tr key={row.city.slug}>
                      <th scope="row">
                        <Link href={`/projects?city=${citySlug(row.city.name)}`}>{row.city.name}</Link>
                      </th>
                      <td>{row.count}</td>
                      <td>{row.lowest ? `${formatInr(row.lowest)} onwards` : "On request"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h2>Questions buyers ask</h2>
            <FaqList faqs={FAQS} />
          </div>
        </div>
      </section>
    </>
  );
}
