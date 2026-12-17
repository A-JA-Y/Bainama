import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Landmark, MapPin, TrainFront } from "lucide-react";
import MiniMap from "@/components/map/MiniMap";
import FaqList from "@/components/site/FaqList";
import LeadForm from "@/components/site/LeadForm";
import ListingCard from "@/components/site/ListingCard";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import { AREAS, getArea } from "@/data/content/areas";
import { placePhoto } from "@/data/content/photos";
import { formatInr, slugify } from "@/lib/format";
import { areaCoords } from "@/lib/geo";
import { listingRatesByArea } from "@/lib/hub-data";
import { listingPlace } from "@/lib/listing-browse";
import { AUTHORITIES } from "@/lib/listing-schema";
import { getLiveListings } from "@/lib/listings";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { areaItems, evaluateGate, robotsFor } from "@/lib/site-plan";

export const dynamicParams = false;

/** An area page is a guide to the place: it shows this many listings and links to the rest. */
const AREA_LISTING_LIMIT = 12;

export function generateStaticParams() {
  return AREAS.map((area) => ({ area: area.slug }));
}

async function load(slug) {
  const area = getArea(slug);
  if (!area) return null;
  const [projects, listings] = await Promise.all([getProjects(), getLiveListings()]);
  const items = areaItems(slug, { projects, listings });
  return { area, items, gate: evaluateGate("listings3", items) };
}

export async function generateMetadata({ params }) {
  const { area: slug } = await params;
  const data = await load(slug);
  if (!data) return {};
  const { area, gate } = data;
  return pageMetadata({
    title: `${area.name}, ${area.city}: area guide, listings and projects`,
    description: area.summary,
    path: `/areas/${area.slug}`,
    image: placePhoto(area.photo)?.src,
    robots: robotsFor(gate.met),
  });
}

export default async function AreaPage({ params }) {
  const { area: slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { area, items } = data;
  const photo = placePhoto(area.photo);
  const authority = AUTHORITIES.find((item) => item.value === area.authority)?.label || area.authority;
  const rates = listingRatesByArea(items.listings)[0];
  const nearby = area.nearby.map(getArea).filter(Boolean);
  const total = items.listings.length + items.projects.length;
  const centre = areaCoords(area.slug);
  // The page shows the first few listings; the rest are on /listings, filtered to this place when it is one location there.
  const places = new Set(items.listings.map((listing) => listingPlace(listing)?.key).filter(Boolean));
  const allListingsPath = `/listings?city=${slugify(area.city)}${places.size === 1 ? `&location=${[...places][0]}` : ""}`;

  return (
    <>
      <PageHero
        crumbs={[
          { name: "Areas", path: "/areas" },
          { name: area.name, path: `/areas/${area.slug}` },
        ]}
        title={`${area.name}, ${area.city}`}
        lede={area.summary}
        photo={photo}
        meta={[
          { icon: <MapPin size={16} aria-hidden="true" />, text: area.city },
          { icon: <Landmark size={16} aria-hidden="true" />, text: authority },
        ]}
      />

      <section className="section section--tight">
        <div className="container content-grid">
          <div>
            <div className="prose">
              <h2 style={{ marginTop: 0 }}>About {area.name}</h2>
              {area.about.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
              <h2>How to get there</h2>
              <ul className="reach-list">
                {area.reach.map((item) => (
                  <li key={item}>
                    <TrainFront size={16} aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
              {centre ? <MiniMap lat={centre.lat} lng={centre.lng} zoom={13} radius={900} label={`Map of ${area.name}, ${area.city}`} /> : null}
              <h2>Known for</h2>
            </div>
            <div className="chip-row" style={{ marginTop: 12 }}>
              {area.knownFor.map((item) => (
                <span key={item} className="chip chip--dotted">
                  {item}
                </span>
              ))}
            </div>

            <div className="hub-block">
              <h2>Typical rent and price per sq m</h2>
              {rates && (rates.sale || rates.rent) ? (
                <div className="stat-row">
                  {rates.sale ? (
                    <div className="stat">
                      <strong>{formatInr(Math.round(rates.sale), { compact: false })}</strong>
                      <span>Median sale price per sq m</span>
                    </div>
                  ) : null}
                  {rates.rent ? (
                    <div className="stat">
                      <strong>{formatInr(Math.round(rates.rent), { compact: false })}</strong>
                      <span>Median rent per sq m a month</span>
                    </div>
                  ) : null}
                  <div className="stat">
                    <strong>{rates.count}</strong>
                    <span>Live listings behind these figures</span>
                  </div>
                </div>
              ) : (
                <p className="muted">
                  We publish typical rates for {area.name} once we have listings with a price and a size here, so the figures come from real
                  asking prices rather than estimates. Ask an advisor for current asking rents and prices.
                </p>
              )}
            </div>

            <div className="hub-block">
              <h2>Live on Bainama in {area.name}</h2>
              {items.listings.length ? (
                <div className="listing-grid">
                  {items.listings.slice(0, AREA_LISTING_LIMIT).map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>
              ) : null}
              {items.listings.length > AREA_LISTING_LIMIT ? (
                <p className="hub-more">
                  Showing {AREA_LISTING_LIMIT} of {items.listings.length} listings.{" "}
                  <Link className="text-link" href={allListingsPath}>
                    Browse them all by type
                  </Link>
                </p>
              ) : null}
              {items.projects.length ? (
                <div className="project-grid project-grid--two" style={{ marginTop: items.listings.length ? 20 : 0 }}>
                  {items.projects.map((project) => (
                    <ProjectCard key={project.slug} project={project} sizes="(max-width: 640px) 90vw, (max-width: 1000px) 46vw, 420px" />
                  ))}
                </div>
              ) : null}
              {!total ? (
                <div className="empty-state">
                  <h3>Nothing live in {area.name} right now</h3>
                  <p>Tell us what you need and we will share what is available, including property that is not online yet.</p>
                </div>
              ) : null}
            </div>

            {area.faqs?.length ? (
              <div className="hub-block">
                <h2>{area.name}: questions buyers ask</h2>
                <FaqList faqs={area.faqs} />
              </div>
            ) : null}

            {nearby.length ? (
              <div className="hub-block">
                <h2>Nearby areas</h2>
                <div className="tile-grid">
                  {nearby.map((item) => (
                    <Link key={item.slug} className="tile" href={`/areas/${item.slug}`}>
                      <h3>{item.name}</h3>
                      <p>{item.summary}</p>
                      <span className="tile__foot">
                        Area guide <ArrowRight size={16} aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="content-grid__aside">
            <div className="card" id="enquire">
              <h2>Property in {area.name}</h2>
              <p className="muted small" style={{ margin: "6px 0 14px" }}>
                Tell us what you need here and an advisor will call you with options that fit.
              </p>
              <LeadForm source="area" submitLabel="Request options" messageLabel="What do you need? (optional)" messagePlaceholder={`e.g. warehouse to rent in ${area.name}`} />
            </div>
            <nav className="card card--tint" aria-label="All areas">
              <h2>Other areas</h2>
              <ul className="link-list">
                {AREAS.filter((item) => item.slug !== area.slug).map((item) => (
                  <li key={item.slug}>
                    <Link href={`/areas/${item.slug}`}>{item.name}</Link>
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
