import Link from "next/link";
import { ArrowRight, BadgeCheck, X } from "lucide-react";
import FaqList from "@/components/site/FaqList";
import LeadForm from "@/components/site/LeadForm";
import ListingCard from "@/components/site/ListingCard";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import { getArea } from "@/data/content/areas";
import { GUIDES } from "@/data/content/guides";
import { getHub } from "@/data/content/hubs";
import { placePhoto } from "@/data/content/photos";
import { PROJECT_STATUSES, bhkOptions } from "@/lib/catalog";
import { formatInr, slugify } from "@/lib/format";
import { areasIn, listingRatesByArea } from "@/lib/hub-data";
import { BROWSE_SEGMENTS, LISTING_DEALS, LISTING_TYPES, dealLabel, segmentOf, segmentPath, typeLabel } from "@/lib/listing-schema";

/** A hub page is a starting point, not the full list: it shows this many listings and links to the rest. */
const HUB_LISTING_LIMIT = 12;
const HUB_RATE_ROWS = 12;

function one(value) {
  return (Array.isArray(value) ? value[0] : value || "").slice(0, 60);
}

function rate(value) {
  return value ? formatInr(Math.round(value), { compact: false }) : "–";
}

/**
 * Shared body of hub (pillar) and spoke pages: filters, live items, a price
 * table by area, links across the silo, FAQs and an enquiry form.
 */
export default function HubView({ page, items, searchParams = {} }) {
  const hub = getHub(page.hubKey);
  const isListings = page.source?.kind === "listings";
  const photo = placePhoto(page.photo);

  // Filters (GET parameters; the canonical URL stays the clean page path).
  const filters = { area: one(searchParams.area), deal: one(searchParams.deal), type: one(searchParams.type), bhk: one(searchParams.bhk), status: one(searchParams.status) };
  let listings = items.listings;
  let projects = items.projects;
  if (filters.area) {
    listings = listings.filter((listing) => listing.area === filters.area);
    projects = projects.filter((project) => project.area === filters.area);
  }
  if (filters.deal) listings = listings.filter((listing) => listing.deal === filters.deal);
  if (filters.type) listings = listings.filter((listing) => listing.type === filters.type);
  if (filters.bhk) projects = projects.filter((project) => project.typology?.some((item) => slugify(item) === filters.bhk));
  if (filters.status) projects = projects.filter((project) => slugify(project.status) === filters.status);
  const activeFilters = Object.entries(filters).filter(([, value]) => value);
  const total = items.listings.length + items.projects.length;
  const shown = listings.length + projects.length;

  const areaOptions = [...new Set([...items.listings.map((item) => item.area), ...items.projects.map((item) => item.area)].filter(Boolean))]
    .map((slug) => getArea(slug))
    .filter(Boolean);
  const dealOptions = LISTING_DEALS.filter((deal) => items.listings.some((item) => item.deal === deal.value));
  const typeOptions = LISTING_TYPES.filter((type) => items.listings.some((item) => item.type === type.value));
  const bhks = bhkOptions(items.projects);
  const statuses = PROJECT_STATUSES.filter((status) => items.projects.some((project) => project.status === status));
  const showFilters = total > 1 && (areaOptions.length > 1 || dealOptions.length > 1 || typeOptions.length > 1 || bhks.length > 1 || statuses.length > 1);

  const rates = isListings ? listingRatesByArea(items.listings).slice(0, HUB_RATE_ROWS) : [];
  // The full lists live on the segment pages (/listings/<segment>), which have city, location and type filters.
  const segments = BROWSE_SEGMENTS.filter((segment) => items.listings.some((listing) => segmentOf(listing) === segment.value));
  // The promise in the page header is made only when every listing on the page carries its verification date.
  const allVerified = items.listings.length > 0 && items.listings.every((listing) => listing.dateVerified);
  const projectRows = !isListings
    ? Object.values(
        items.projects.reduce((groups, project) => {
          const key = project.locality || project.city;
          const group = groups[key] || { name: key, city: project.city, count: 0, lowest: null };
          group.count += 1;
          if (project.price?.from) group.lowest = group.lowest ? Math.min(group.lowest, project.price.from) : project.price.from;
          groups[key] = group;
          return groups;
        }, {}),
      ).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    : [];

  const siblings = hub.spokes.map((spoke) => ({ name: spoke.name, path: `${hub.path}/${spoke.key}` }));
  const guides = GUIDES.filter((guide) => guide.feeds?.href === page.path || guide.feeds?.href?.startsWith(`${hub.path}/`));
  const areas = areasIn(page.source?.cities || []);
  const crumbs = page.isPillar
    ? [{ name: hub.name, path: hub.path }]
    : [
        { name: hub.name, path: hub.path },
        { name: page.name, path: page.path },
      ];

  return (
    <>
      <PageHero crumbs={crumbs} title={page.title} lede={page.intro} photo={photo} meta={[{ icon: <BadgeCheck size={16} aria-hidden="true" />, text: !isListings ? "Developer prices shown with the date we recorded them" : allVerified ? "Every listing inspected in person, with the date verified" : "Listings carry the date we verified them, once we have" }]} />

      <section className="section section--tight">
        <div className="container content-grid">
          <div>
            {showFilters ? (
              <form className="filter-bar" action={page.path} method="get" aria-label="Filter this page">
                {areaOptions.length > 1 ? (
                  <div className="field">
                    <label htmlFor="h-area">Area</label>
                    <select id="h-area" name="area" defaultValue={filters.area}>
                      <option value="">All areas</option>
                      {areaOptions.map((area) => (
                        <option key={area.slug} value={area.slug}>
                          {area.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
                {dealOptions.length > 1 ? (
                  <div className="field">
                    <label htmlFor="h-deal">Deal</label>
                    <select id="h-deal" name="deal" defaultValue={filters.deal}>
                      <option value="">Any</option>
                      {dealOptions.map((deal) => (
                        <option key={deal.value} value={deal.value}>
                          {deal.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
                {typeOptions.length > 1 ? (
                  <div className="field">
                    <label htmlFor="h-type">Type</label>
                    <select id="h-type" name="type" defaultValue={filters.type}>
                      <option value="">Any</option>
                      {typeOptions.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
                {bhks.length > 1 ? (
                  <div className="field">
                    <label htmlFor="h-bhk">Configuration</label>
                    <select id="h-bhk" name="bhk" defaultValue={filters.bhk}>
                      <option value="">Any</option>
                      {bhks.map((item) => (
                        <option key={item} value={slugify(item)}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
                {statuses.length > 1 ? (
                  <div className="field">
                    <label htmlFor="h-status">Status</label>
                    <select id="h-status" name="status" defaultValue={filters.status}>
                      <option value="">Any</option>
                      {statuses.map((status) => (
                        <option key={status} value={slugify(status)}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
                <div className="filter-bar__actions">
                  <button type="submit" className="btn btn--gold">
                    Apply
                  </button>
                </div>
              </form>
            ) : null}

            {total ? (
              <div className="results-meta">
                <p aria-live="polite">{activeFilters.length ? `${shown} of ${total} shown` : `${total} live ${total === 1 ? "item" : "items"}`}</p>
                {activeFilters.length ? (
                  <div className="chip-row">
                    {activeFilters.map(([key, value]) => {
                      const next = new URLSearchParams(activeFilters.filter(([other]) => other !== key));
                      const label =
                        key === "area" ? getArea(value)?.name : key === "deal" ? dealLabel(value) : key === "type" ? typeLabel(value) : key === "status" ? statuses.find((status) => slugify(status) === value) : bhks.find((item) => slugify(item) === value);
                      return (
                        <Link key={key} className="chip" href={next.toString() ? `${page.path}?${next}` : page.path}>
                          {label || value} <X size={14} aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}

            {listings.length ? (
              <div className="listing-grid">
                {listings.slice(0, HUB_LISTING_LIMIT).map((listing) => (
                  <ListingCard key={listing.id} listing={listing} headingLevel={2} />
                ))}
              </div>
            ) : null}
            {listings.length && segments.length ? (
              <p className="hub-more">
                {listings.length > HUB_LISTING_LIMIT ? `Showing ${HUB_LISTING_LIMIT} of ${listings.length}. ` : ""}
                Browse every listing by city, location and type:{" "}
                {segments.map((segment, index) => (
                  <span key={segment.value}>
                    {index ? ", " : ""}
                    <Link className="text-link" href={segmentPath(segment.value)}>
                      {segment.label}
                    </Link>
                  </span>
                ))}
              </p>
            ) : null}
            {projects.length ? (
              <>
                {listings.length ? <h2 className="hub-subhead">Projects</h2> : null}
                <div className="project-grid project-grid--two">
                  {projects.map((project, index) => (
                    <ProjectCard key={project.slug} project={project} eager={index < 2} headingLevel={listings.length ? 3 : 2} sizes="(max-width: 640px) 90vw, (max-width: 1000px) 46vw, 420px" />
                  ))}
                </div>
              </>
            ) : null}
            {!total ? (
              <div className="empty-state">
                <h2>{isListings ? "No live listings here yet" : "No projects here yet"}</h2>
                <p>
                  {isListings ? "This list fills up as we add property here." : "We only publish projects we can sell, so this list fills up as we verify new options."} Tell
                  us what you need and an advisor will share what is available now, including space that is not online yet.
                </p>
                <div className="chip-row" style={{ justifyContent: "center", marginTop: 16 }}>
                  <a className="btn btn--gold" href="#enquire">
                    Tell us what you need
                  </a>
                  {isListings ? (
                    <Link className="btn btn--outline" href="/list-your-property">
                      List your property
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : total && !shown ? (
              <div className="empty-state">
                <h2>Nothing matches these filters</h2>
                <p>
                  <Link className="text-link" href={page.path}>
                    Clear the filters
                  </Link>
                </p>
              </div>
            ) : null}

            {rates.length ? (
              <div className="hub-block">
                <h2>Typical rates by area</h2>
                <p className="muted">Median of the live listings on this page, per square metre of covered area (plot area where there is no building).</p>
                <div className="table-wrap">
                  <table className="data-table data-table--wide">
                    <thead>
                      <tr>
                        <th scope="col">Area</th>
                        <th scope="col">Listings</th>
                        <th scope="col">Sale price / sq m</th>
                        <th scope="col">Rent / sq m / month</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rates.map((row) => (
                        <tr key={row.key}>
                          <th scope="row">{row.slug ? <Link href={`/areas/${row.slug}`}>{row.name}</Link> : row.name}</th>
                          <td>{row.count}</td>
                          <td>{rate(row.sale)}</td>
                          <td>{rate(row.rent)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {projectRows.length ? (
              <div className="hub-block">
                <h2>Starting prices by locality</h2>
                <p className="muted">The lowest starting price each developer has published, as recorded on Bainama.</p>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Locality</th>
                        <th scope="col">Projects</th>
                        <th scope="col">From</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectRows.map((row) => (
                        <tr key={row.name}>
                          <th scope="row">
                            {row.name}
                            {row.name !== row.city ? <span className="tracker__dev">{row.city}</span> : null}
                          </th>
                          <td>{row.count}</td>
                          <td>{row.lowest ? formatInr(row.lowest) : "On request"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {page.isPillar ? (
              <div className="hub-block">
                <h2>Explore {hub.name.toLowerCase()}</h2>
                <div className="tile-grid">
                  {siblings.map((spoke) => (
                    <Link key={spoke.path} className="tile" href={spoke.path}>
                      <h3>{spoke.name}</h3>
                      <span className="tile__foot">
                        Open <ArrowRight size={16} aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {areas.length ? (
              <div className="hub-block">
                <h2>Areas we cover</h2>
                <div className="chip-row">
                  {areas.map((area) => (
                    <Link key={area.slug} className="chip" href={`/areas/${area.slug}`}>
                      {area.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {page.faqs?.length ? (
              <div className="hub-block">
                <h2>Frequently asked questions</h2>
                <FaqList faqs={page.faqs} />
              </div>
            ) : null}
          </div>

          <aside className="content-grid__aside">
            <div className="card" id="enquire">
              <h2>{isListings ? "Looking for space?" : "Want a shortlist?"}</h2>
              <p className="muted small" style={{ margin: "6px 0 14px" }}>
                Tell us the size, budget and area. An advisor will call you with verified options.
              </p>
              <LeadForm source="hub" submitLabel="Request options" messageLabel="What do you need? (optional)" messagePlaceholder={isListings ? "e.g. 2,000 sq m shed, 150 kVA, Ecotech 3" : "e.g. 3 BHK under ₹2 Cr, ready by 2028"} />
            </div>
            <nav className="card card--tint" aria-label={`More in ${hub.name}`}>
              <h2>More in {hub.name.toLowerCase()}</h2>
              <ul className="link-list">
                {!page.isPillar ? (
                  <li>
                    <Link href={hub.path}>
                      {hub.title} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ) : null}
                {siblings
                  .filter((spoke) => spoke.path !== page.path)
                  .map((spoke) => (
                    <li key={spoke.path}>
                      <Link href={spoke.path}>
                        {spoke.name} <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
            {guides.length ? (
              <div className="card card--cream">
                <h2>Read first</h2>
                <ul className="link-list">
                  {guides.map((guide) => (
                    <li key={guide.slug}>
                      <Link href={`/guides/${guide.slug}`}>{guide.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </section>
    </>
  );
}

