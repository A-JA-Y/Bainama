import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Building2, Factory, HandCoins, Warehouse } from "lucide-react";
import WhereForm from "@/components/listings/WhereForm";
import ListingCard from "@/components/site/ListingCard";
import PageHero from "@/components/site/PageHero";
import { placePhoto } from "@/data/content/photos";
import { LISTINGS_PAGE } from "@/data/content/segments";
import { plural } from "@/lib/format";
import { browseIndex } from "@/lib/listing-browse";
import { listingLocation } from "@/lib/listing-schema";
import { getLiveListings } from "@/lib/listings";
import { pageMetadata } from "@/lib/seo";
import { robotsFor } from "@/lib/site-plan";

const ICONS = { commercial: BriefcaseBusiness, industrial: Factory, warehouse: Warehouse, preleased: HandCoins };
const chipClass = (option) => `chip${option.count ? "" : " chip--empty"}`;

export async function generateMetadata() {
  const view = browseIndex(await getLiveListings());
  return pageMetadata({
    title: `${LISTINGS_PAGE.title} in Noida and Greater Noida`,
    description: LISTINGS_PAGE.description,
    path: "/listings",
    image: placePhoto(LISTINGS_PAGE.photo)?.src,
    robots: robotsFor(view.total > 0),
  });
}

/** The site structure on one page: City / Location, then each segment with its Buy or Rent / Lease choices and types. */
export default async function ListingsPage({ searchParams }) {
  const view = browseIndex(await getLiveListings(), await searchParams);
  const where = view.location ? listingLocation({ locality: view.location.name, city: view.location.city }) : view.city;

  return (
    <>
      <PageHero crumbs={[{ name: "Listings", path: "/listings" }]} title={LISTINGS_PAGE.title} lede={LISTINGS_PAGE.lede} photo={placePhoto(LISTINGS_PAGE.photo)} />

      <section className="section section--tight">
        <div className="container">
          <div className="browse-panel">
            <div className="browse-panel__row">
              <span className="browse-panel__label">City / Location</span>
              <WhereForm key={`${view.filters.city}|${view.filters.location}`} action="/listings" cities={view.cities} locations={view.locations} city={view.filters.city} location={view.filters.location} />
            </div>
          </div>

          <div className="results-meta">
            <p aria-live="polite">
              {plural(view.total, "property", "properties")} {where ? `in ${where}` : "in all cities"}
            </p>
            {where ? (
              <Link className="text-link" href="/listings" scroll={false}>
                Show all cities
              </Link>
            ) : null}
          </div>

          <div className="segment-grid">
            {view.segments.map(({ segment, count, href, modes }) => {
              const Icon = ICONS[segment.value] || Building2;
              const typed = modes.some((mode) => mode.types.length);
              return (
                <article key={segment.value} className="segment-card">
                  <header className="segment-card__head">
                    <span className="segment-card__icon" aria-hidden="true">
                      <Icon size={24} strokeWidth={1.75} />
                    </span>
                    <div>
                      <h2>
                        <Link href={href}>{segment.label}</Link>
                      </h2>
                      <p>{count ? plural(count, "property", "properties") : "Nothing listed yet"}</p>
                    </div>
                  </header>
                  {typed ? (
                    modes.map((mode) => (
                      <div key={mode.value} className="segment-card__mode">
                        <h3>{modes.length === 1 ? `${mode.label} only` : mode.label}</h3>
                        <div className="chip-row">
                          <Link className={chipClass(mode)} href={mode.href}>
                            All <span className="chip__count">{mode.count}</span>
                          </Link>
                          {mode.types.map((type) => (
                            <Link key={type.value} className={chipClass(type)} href={type.href}>
                              {type.label} <span className="chip__count">{type.count}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="segment-card__mode">
                      <div className="chip-row">
                        {modes.map((mode) => (
                          <Link key={mode.value} className={chipClass(mode)} href={mode.href}>
                            {mode.label} <span className="chip__count">{mode.count}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  <Link className="segment-card__all" href={href}>
                    View all<span className="visually-hidden"> {segment.nounPlural}</span> <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

          <p className="browse-aside">
            Looking for a home? <Link href="/projects">New residential projects</Link> and <Link href="/homes">flats and homes</Link> have their own pages.
          </p>
        </div>
      </section>

      {view.latest.length ? (
        <section className="section section--soft" aria-labelledby="latest-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="latest-title">Latest listings{where ? ` in ${where}` : ""}</h2>
                <p>The newest of each kind of property.</p>
              </div>
            </div>
            <div className="listing-grid">
              {view.latest.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
