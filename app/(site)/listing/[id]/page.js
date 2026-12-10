import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building, CalendarCheck, MapPin } from "lucide-react";
import MiniMap from "@/components/map/MiniMap";
import ProjectGallery from "@/components/project/ProjectGallery";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import LeadForm from "@/components/site/LeadForm";
import { getArea } from "@/data/content/areas";
import { formatDate, formatInr, formatNumber } from "@/lib/format";
import { listingCoords } from "@/lib/geo";
import {
  AUTHORITIES,
  CLOSED_LISTING_GRACE_DAYS,
  closedListingTarget,
  dealLabel,
  isClosedPastGrace,
  listingHub,
  listingPath,
  listingPrice,
  listingRatePerSqm,
  listingTitle,
  typeLabel,
} from "@/lib/listing-schema";
import { getListing } from "@/lib/listings";
import { pageMetadata } from "@/lib/seo";
import "../../projects/[slug]/project.css";

// Rendered on first visit, then cached and re-checked periodically (the site
// layout sets 10 minutes), so leased or sold listings redirect to their area
// once the grace period ends.
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

/** "1001-factory-ecotech-3" -> 1001 */
function parseId(value) {
  const match = /^(\d{1,9})(?:-|$)/.exec(value || "");
  return match ? Number(match[1]) : null;
}

async function load(param) {
  const id = parseId(param);
  return id ? getListing(id) : null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const listing = await load(id);
  if (!listing) return {};
  const area = getArea(listing.area);
  const title = listingTitle(listing, area?.name);
  const size = listing.coveredAreaSqm ? `${formatNumber(listing.coveredAreaSqm)} sq m covered` : `${formatNumber(listing.plotAreaSqm)} sq m plot`;
  return pageMetadata({
    title,
    description: `${title}: ${size}, ${listingPrice(listing)}. Verified by Bainama on ${formatDate(listing.dateVerified)}.`,
    path: listingPath(listing),
    image: listing.photos?.[0]?.src,
    robots: listing.status === "live" ? undefined : { index: false, follow: true },
  });
}

export default async function ListingPage({ params }) {
  const { id } = await params;
  const listing = await load(id);
  if (!listing) notFound();
  if (isClosedPastGrace(listing)) permanentRedirect(closedListingTarget(listing));
  const canonical = listingPath(listing);
  if (`/listing/${id}` !== canonical) permanentRedirect(canonical);

  const area = getArea(listing.area);
  const hub = listingHub(listing.type);
  const title = listingTitle(listing, area?.name);
  const location = [listing.locality, area?.name, listing.city].filter(Boolean).join(", ");
  const authority = AUTHORITIES.find((item) => item.value === listing.authority)?.label;
  const rate = listingRatePerSqm(listing);
  const closed = listing.status !== "live";
  const centre = listingCoords(listing);
  const graceEnds = closed && listing.statusChangedAt ? new Date(new Date(listing.statusChangedAt).getTime() + CLOSED_LISTING_GRACE_DAYS * 86400000) : null;
  const images = (listing.photos || []).map((photo, index) => ({ src: photo.src, alt: photo.alt || `${title}, photo ${index + 1}` }));
  const yesNo = { yes: "Yes", no: "No", unknown: "Not confirmed" };
  const facts = [
    ["Property type", typeLabel(listing.type)],
    ["Deal", dealLabel(listing.deal)],
    ["Plot area", listing.plotAreaSqm ? `${formatNumber(listing.plotAreaSqm)} sq m` : ""],
    ["Covered area", listing.coveredAreaSqm ? `${formatNumber(listing.coveredAreaSqm)} sq m` : ""],
    ["Building age", listing.buildingAgeYears ? `${listing.buildingAgeYears} years` : ""],
    ["Power load", listing.powerLoadKva ? `${formatNumber(listing.powerLoadKva)} kVA` : ""],
    ["Floor height", listing.floorHeightM ? `${listing.floorHeightM} m` : ""],
    ["Loading dock", listing.loadingDock],
    ["Authority", authority],
    ["Leasehold years left", listing.leaseholdYearsLeft ? `${listing.leaseholdYearsLeft} years` : ""],
    ["Transfer charges (estimate)", listing.transferCharges],
    ["Fire NOC", yesNo[listing.fireNoc] || ""],
    [listing.deal === "rent" ? "Rent" : "Price", listingPrice(listing)],
    [listing.deal === "rent" ? "Rent per sq m a month" : "Price per sq m", rate ? formatInr(Math.round(rate), { compact: false }) : ""],
  ].filter(([, value]) => value);

  return (
    <div className="project-page">
      <div className="container">
        <Breadcrumbs
          items={[
            { name: hub.name, path: hub.path },
            ...(area ? [{ name: area.name, path: `/areas/${area.slug}` }] : []),
            { name: title, path: canonical },
          ]}
        />
        <header className="p-head">
          <div>
            <h1 className="p-title">{title}</h1>
            <p className="p-address">
              <MapPin size={16} aria-hidden="true" /> {location}
            </p>
            <div className="p-head__actions">
              <span className="badge">{dealLabel(listing.deal)}</span>
              <span className="badge badge--gold">{typeLabel(listing.type)}</span>
              {closed ? <span className="badge badge--warn">{listing.status === "sold" ? "Sold" : "Leased"}</span> : null}
              <span className="badge badge--dark">
                <BadgeCheck size={14} aria-hidden="true" /> Verified {formatDate(listing.dateVerified)}
              </span>
            </div>
          </div>
        </header>

        {closed ? (
          <p className="notice" role="status" style={{ marginBottom: 18 }}>
            This property has been {listing.status === "sold" ? "sold" : "leased"}
            {listing.statusChangedAt ? ` (${formatDate(listing.statusChangedAt)})` : ""}. We keep the page for reference
            {graceEnds ? ` until ${formatDate(graceEnds)}` : ""}.{" "}
            {area ? (
              <Link href={`/areas/${area.slug}`}>See what is live in {area.name}</Link>
            ) : (
              <Link href={hub.path}>See what is live</Link>
            )}
            .
          </p>
        ) : null}

        {images.length ? (
          <ProjectGallery images={images} />
        ) : (
          <div className="listing-noimage">
            <Building size={44} aria-hidden="true" />
            <span>Photos on request</span>
          </div>
        )}

        <div className="p-layout" style={{ marginTop: 24 }}>
          <div className="p-main">
            <section className="p-section" aria-labelledby="facts-title">
              <h2 id="facts-title" className="p-section__head">
                Property facts
              </h2>
              <div className="p-section__body">
                <p className="listing-price">{listingPrice(listing)}</p>
                {listing.priceNote ? <p className="p-minor">{listing.priceNote}</p> : null}
                <div className="table-wrap" style={{ marginTop: 16 }}>
                  <table className="data-table">
                    <tbody>
                      {facts.map(([label, value]) => (
                        <tr key={label}>
                          <th scope="row">{label}</th>
                          <td>{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="p-minor" style={{ marginTop: 12 }}>
                  <CalendarCheck size={14} aria-hidden="true" /> Facts recorded at our site visit on {formatDate(listing.dateVerified)}. Confirm
                  dues, the lease deed and permissions with the authority before you pay.
                </p>
              </div>
            </section>

            {listing.description ? (
              <section className="p-section" aria-labelledby="about-title">
                <h2 id="about-title" className="p-section__head">
                  About this property
                </h2>
                <div className="p-section__body prose">
                  {listing.description.split(/\n{2,}/).map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ) : null}

            {centre ? (
              <section className="p-section" aria-labelledby="location-title">
                <h2 id="location-title" className="p-section__head">
                  Location
                </h2>
                <div className="p-section__body">
                  <p className="muted">{location}. The circle shows the neighbourhood; we share the exact address before the site visit.</p>
                  <MiniMap lat={centre.lat} lng={centre.lng} zoom={area ? 14 : 12} radius={area ? 700 : 2500} label={`Approximate location in ${area?.name || listing.city}`} />
                </div>
              </section>
            ) : null}

            <p>
              <Link className="text-link" href={area ? `/areas/${area.slug}` : hub.path}>
                More in {area ? area.name : hub.name.toLowerCase()} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </p>
          </div>

          <aside className="p-aside">
            <div className="p-card p-enquire" id="enquire">
              <h2>{closed ? "Looking for something similar?" : "Arrange a site visit"}</h2>
              <p className="muted small">An advisor will call you with the details and a time to visit.</p>
              <LeadForm source="listing" listingId={String(listing.id)} projectName={title} submitLabel={closed ? "Show me similar options" : "Request a visit"} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
