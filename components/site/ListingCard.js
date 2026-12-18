import Link from "next/link";
import { ArrowRight, Building } from "lucide-react";
import Img from "@/components/site/Img";
import { getArea } from "@/data/content/areas";
import { formatDate, formatInr } from "@/lib/format";
import { dealLabel, listingHasPrice, listingLocation, listingPath, listingPrice, listingSize, listingTitle, listingYield, segmentInfo, segmentOf, typeLabel } from "@/lib/listing-schema";

/**
 * A listing as a card: photo with the segment and the deal on it, title, price,
 * then area, type and location. A preleased property also shows its rental income.
 * The whole card opens the listing.
 */
export default function ListingCard({ listing, headingLevel = 3, sizes = "(max-width: 640px) 92vw, (max-width: 1000px) 46vw, 400px" }) {
  const Heading = `h${headingLevel}`;
  const area = getArea(listing.area);
  const photo = listing.photos?.[0];
  const closed = listing.status !== "live";
  const segment = segmentInfo(segmentOf(listing));
  const size = listingSize(listing);
  const priced = listingHasPrice(listing);
  const preleased = listing.deal === "pre-leased";
  const rentalYield = listingYield(listing);
  return (
    <article className="listing-card">
      <div className="listing-card__media">
        {photo ? (
          <Img src={photo.src} alt="" fill sizes={sizes} quality={60} />
        ) : (
          <div className="listing-card__placeholder">
            <Building size={40} aria-hidden="true" />
            <span>Photos on request</span>
          </div>
        )}
        <div className="listing-card__badges">
          {segment?.browse ? <span className="badge badge--dark">{segment.label}</span> : null}
          {/* A preleased property is always for sale; its segment badge already says "Preleased". */}
          <span className="badge badge--sale">{preleased && segment?.browse ? "For sale" : dealLabel(listing.deal)}</span>
          {closed ? <span className="badge badge--warn">{listing.status === "sold" ? "Sold" : "Leased"}</span> : null}
        </div>
      </div>
      <div className="listing-card__body">
        <Heading className="listing-card__title">
          <Link href={listingPath(listing)}>{listingTitle(listing, area?.name)}</Link>
        </Heading>
        <p className="listing-card__price">
          {priced ? <span>{listing.deal === "rent" ? "Rent" : "Asking price"}</span> : null}
          {listingPrice(listing)}
        </p>
        <dl className="fact-list">
          {preleased && listing.tenantRentMonthly ? (
            <div>
              <dt>Rental income</dt>
              <dd>
                {formatInr(listing.tenantRentMonthly)} / month{rentalYield ? ` (${rentalYield}% a year)` : ""}
              </dd>
            </div>
          ) : null}
          {size ? (
            <div>
              <dt>Area</dt>
              <dd>{size}</dd>
            </div>
          ) : null}
          <div>
            <dt>Type</dt>
            <dd>{typeLabel(listing.type)}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{listingLocation(listing, area?.name)}</dd>
          </div>
          {listing.dateVerified ? (
            <div>
              <dt>Verified</dt>
              <dd>{formatDate(listing.dateVerified)}</dd>
            </div>
          ) : null}
        </dl>
        <span className="listing-card__more" aria-hidden="true">
          View details <ArrowRight size={16} />
        </span>
      </div>
    </article>
  );
}
