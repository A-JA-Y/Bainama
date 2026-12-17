import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import Pagination from "@/components/listings/Pagination";
import WhereForm from "@/components/listings/WhereForm";
import LeadForm from "@/components/site/LeadForm";
import ListingCard from "@/components/site/ListingCard";
import PageHero from "@/components/site/PageHero";
import { placePhoto } from "@/data/content/photos";
import { SEGMENT_PAGES } from "@/data/content/segments";
import { plural } from "@/lib/format";
import { browseSegment } from "@/lib/listing-browse";
import { BROWSE_SEGMENTS, listingLocation, segmentInfo, segmentPath, typePlural } from "@/lib/listing-schema";
import { getLiveListings } from "@/lib/listings";
import { pageMetadata } from "@/lib/seo";
import { robotsFor } from "@/lib/site-plan";

// Only the segments in the site structure exist (lib/listing-schema.js); anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return BROWSE_SEGMENTS.map((segment) => ({ segment: segment.value }));
}

const REGION = "Noida and Greater Noida";
const forWhat = (mode) => (mode === "rent" ? "for rent or lease" : "for sale");
const lowerFirst = (text) => (/^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);
const chipClass = (option) => `chip${option.active ? " is-active" : option.count ? "" : " chip--empty"}`;

async function load(params, searchParams) {
  const { segment } = await params;
  const info = segmentInfo(segment);
  const copy = SEGMENT_PAGES[segment];
  if (!info?.browse || !copy) return null;
  return { copy, view: browseSegment(await getLiveListings(), segment, await searchParams) };
}

export async function generateMetadata({ params, searchParams }) {
  const page = await load(params, searchParams);
  if (!page) return {};
  const { copy, view } = page;
  return pageMetadata({
    title: `${copy.title} ${forWhat(view.filters.mode)} in ${REGION}`,
    description: copy.lede,
    // Buy and Rent / Lease are two lists; type, city, location and page number are views of them.
    path: segmentPath(view.segment.value, { mode: view.filters.mode }),
    image: placePhoto(copy.photo)?.src,
    robots: robotsFor(view.inSegment > 0),
  });
}

export default async function SegmentPage({ params, searchParams }) {
  const page = await load(params, searchParams);
  if (!page) notFound();
  const { copy, view } = page;
  const { segment, filters } = view;
  const base = segmentPath(segment.value);
  const type = view.types.find((item) => item.value && item.active);
  const where = view.location ? listingLocation({ locality: view.location.name, city: view.location.city }) : view.city;

  // "IT / ITES spaces for sale in Sector 136, Noida"
  const what = type ? (segment.value === "preleased" ? `Preleased ${lowerFirst(typePlural(type.value))}` : typePlural(type.value)) : copy.title;
  const heading = `${what} ${forWhat(filters.mode)} in ${where || REGION}`;

  const chosen = [
    type ? { key: "type", label: type.label } : null,
    view.location ? { key: "location", label: view.location.name } : view.city ? { key: "city", label: view.city } : null,
  ].filter(Boolean);
  const without = (key) => (key === "type" ? view.href({ type: "" }) : key === "location" ? view.href({ location: "" }) : view.href({ city: "", location: "" }));
  const otherMode = view.modes.find((mode) => !mode.active && mode.count);
  const others = BROWSE_SEGMENTS.filter((item) => item.value !== segment.value);

  return (
    <>
      <PageHero
        crumbs={[
          { name: "Listings", path: "/listings" },
          { name: segment.label, path: base },
        ]}
        title={heading}
        lede={copy.lede}
        photo={placePhoto(copy.photo)}
      />

      <section className="section section--tight">
        <div className="container">
          <div className="browse-panel" id="results">
            <div className="browse-panel__row">
              <span className="browse-panel__label" id="browse-for">
                For
              </span>
              <div className="chip-row" role="group" aria-labelledby="browse-for">
                {view.modes.map((mode) => (
                  <Link key={mode.value} className={chipClass(mode)} href={mode.href} scroll={false} aria-current={mode.active ? "true" : undefined}>
                    {mode.label} <span className="chip__count">{mode.count}</span>
                  </Link>
                ))}
                {view.modes.length === 1 ? <span className="browse-panel__note">Buy only</span> : null}
              </div>
            </div>
            <div className="browse-panel__row">
              <span className="browse-panel__label">City / Location</span>
              <WhereForm
                key={`${filters.mode}|${filters.type}|${filters.city}|${filters.location}`}
                action={base}
                keep={{ mode: filters.mode === "buy" ? "" : filters.mode, type: filters.type }}
                cities={view.cities}
                locations={view.locations}
                city={filters.city}
                location={filters.location}
              />
            </div>
            {view.types.length ? (
              <div className="browse-panel__row">
                <span className="browse-panel__label" id="browse-type">
                  Type
                </span>
                <div className="chip-row" role="group" aria-labelledby="browse-type">
                  {view.types.map((item) => (
                    <Link key={item.value || "all"} className={chipClass(item)} href={item.href} scroll={false} aria-current={item.active ? "true" : undefined}>
                      {item.label} <span className="chip__count">{item.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="results-meta">
            <p aria-live="polite">
              {plural(view.total, "property", "properties")}
              {view.pages > 1 ? `, page ${view.page} of ${view.pages}` : ""}
            </p>
            {chosen.length ? (
              <div className="chip-row">
                {chosen.map((item) => (
                  <Link key={item.key} className="chip" href={without(item.key)} scroll={false} aria-label={`Remove filter ${item.label}`}>
                    {item.label} <X size={14} aria-hidden="true" />
                  </Link>
                ))}
                {chosen.length > 1 ? (
                  <Link className="text-link" href={view.href({ type: "", city: "", location: "" })} scroll={false}>
                    Clear all
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>

          {view.items.length ? (
            <>
              <div className="listing-grid">
                {view.items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} headingLevel={2} />
                ))}
              </div>
              <Pagination page={view.page} pages={view.pages} href={(number) => `${view.href({ page: number })}#results`} />
            </>
          ) : (
            <div className="empty-state">
              <h2>{view.inSegment ? "Nothing matches these choices" : `No ${segment.nounPlural} listed yet`}</h2>
              <p>
                {view.inSegment
                  ? "Try another type or location, or tell us what you need and an advisor will share what is available."
                  : "Nothing is listed here at the moment. Tell us what you need and an advisor will share what is available, including property that is not online yet."}
              </p>
              <div className="chip-row" style={{ justifyContent: "center", marginTop: 16 }}>
                {chosen.length ? (
                  <Link className="btn btn--outline" href={view.href({ type: "", city: "", location: "" })} scroll={false}>
                    Clear the filters
                  </Link>
                ) : otherMode ? (
                  <Link className="btn btn--outline" href={otherMode.href} scroll={false}>
                    See {otherMode.count} {otherMode.value === "rent" ? "for rent or lease" : "for sale"}
                  </Link>
                ) : null}
                <a className="btn btn--gold" href="#enquire">
                  Tell us what you need
                </a>
                {!view.inSegment ? (
                  <Link className="btn btn--outline" href="/list-your-property">
                    List your property
                  </Link>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section section--soft" id="enquire">
        <div className="container grid-2">
          <div>
            <h2>Tell us what you need</h2>
            <p className="muted" style={{ marginTop: 8 }}>
              Share the size, the budget and the location you have in mind. An advisor will call you with what is available.
            </p>
            <nav aria-label="Other kinds of property" style={{ marginTop: 18 }}>
              <ul className="link-list">
                {others.map((item) => (
                  <li key={item.value}>
                    <Link href={segmentPath(item.value, { city: filters.city, location: "" })}>
                      {item.label} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/projects">
                    Residential projects <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
          <div className="card">
            <LeadForm source="hub" submitLabel="Request options" messageLabel="What do you need? (optional)" messagePlaceholder={copy.ask} />
          </div>
        </div>
      </section>
    </>
  );
}
