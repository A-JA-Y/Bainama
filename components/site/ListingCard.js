import Link from "next/link";
import { Building } from "lucide-react";
import Img from "@/components/site/Img";
import { getArea } from "@/data/content/areas";
import { formatDate, formatNumber } from "@/lib/format";
import { dealLabel, listingPath, listingPrice, listingTitle, typeLabel } from "@/lib/listing-schema";

export default function ListingCard({ listing, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  const area = getArea(listing.area);
  const photo = listing.photos?.[0];
  const closed = listing.status !== "live";
  return (
    <article className="listing-card">
      <div className="listing-card__media">
        {photo ? (
          <Img src={photo.src} alt="" fill sizes="(max-width: 640px) 92vw, 220px" quality={60} />
        ) : (
          <div className="listing-card__placeholder">
            <Building size={40} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="listing-card__body">
        <div className="listing-card__badges">
          <span className="badge">{dealLabel(listing.deal)}</span>
          <span className="badge badge--gold">{typeLabel(listing.type)}</span>
          {closed ? <span className="badge badge--warn">{listing.status === "sold" ? "Sold" : "Leased"}</span> : null}
        </div>
        <Heading>
          <Link href={listingPath(listing)}>{listingTitle(listing, area?.name)}</Link>
        </Heading>
        <p className="listing-card__price">{listingPrice(listing)}</p>
        <dl className="fact-list">
          {listing.coveredAreaSqm ? (
            <div>
              <dt>Covered area</dt>
              <dd>{formatNumber(listing.coveredAreaSqm)} sq m</dd>
            </div>
          ) : null}
          {listing.plotAreaSqm ? (
            <div>
              <dt>Plot area</dt>
              <dd>{formatNumber(listing.plotAreaSqm)} sq m</dd>
            </div>
          ) : null}
          <div>
            <dt>Location</dt>
            <dd>{[listing.locality, area?.name, listing.city].filter(Boolean).join(", ")}</dd>
          </div>
          {listing.dateVerified ? (
            <div>
              <dt>Verified</dt>
              <dd>{formatDate(listing.dateVerified)}</dd>
            </div>
          ) : null}
        </dl>
      </div>
    </article>
  );
}
