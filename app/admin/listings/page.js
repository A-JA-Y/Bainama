import Link from "next/link";
import { Plus } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import ListingsTable from "@/components/admin/ListingsTable";
import { getArea } from "@/data/content/areas";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import {
  LISTING_SEGMENTS,
  dealMode,
  isClosedPastGrace,
  listingHasPrice,
  listingLocation,
  listingPath,
  listingPrice,
  listingTitle,
  segmentInfo,
  segmentOf,
  segmentTypeOf,
  typeLabel,
  typeShort,
} from "@/lib/listing-schema";
import { getAllListings } from "@/lib/listings";

export const metadata = { title: "Listings" };

/** "Commercial · Buy · Office": the listing's place in the site structure. */
function filedUnder(listing) {
  const segment = segmentInfo(segmentOf(listing));
  if (!segment) return "";
  const steps = [segment.label, segment.deals.length > 1 ? (dealMode(listing.deal) === "rent" ? "Rent / Lease" : "Buy") : "Buy only"];
  const option = segment.browse && segment.types.length > 1 ? segmentTypeOf(segment, listing) : "";
  if (option) steps.push(typeShort(option));
  return steps.join(" · ");
}

export default async function AdminListings({ searchParams }) {
  const session = await requireAdminPage("/admin/listings");
  const deleted = (await searchParams).deleted;
  const listings = await getAllListings();
  // Only what the table shows goes to the browser, not the whole listing.
  const rows = listings.map((listing) => {
    const area = getArea(listing.area);
    const expired = isClosedPastGrace(listing);
    const title = listingTitle(listing, area?.name);
    const place = listingLocation(listing, area?.name);
    const type = typeLabel(listing.type);
    return {
      id: listing.id,
      ref: listing.refCode || "",
      title,
      place,
      segment: segmentOf(listing),
      filed: filedUnder(listing),
      type,
      price: listingPrice(listing),
      priced: listingHasPrice(listing),
      status: listing.status,
      featured: Boolean(listing.featured),
      photos: listing.photos?.length || 0,
      verified: listing.dateVerified ? formatDate(listing.dateVerified) : "",
      expired,
      path: expired ? "" : listingPath(listing),
      search: [listing.id, listing.refCode, title, place, type, listing.landmark, listing.address].filter(Boolean).join(" ").toLowerCase(),
    };
  });
  return (
    <AdminShell
      active="listings"
      title="Listings"
      description="Commercial, industrial, warehouse and preleased property, and resale homes and plots. Each listing is filed by segment, then Buy or Rent / Lease, then type."
      email={session.email}
      actions={
        <Link className="a-btn a-btn--primary" href="/admin/listings/new">
          <Plus size={16} aria-hidden="true" /> New listing
        </Link>
      }
    >
      {deleted ? <p className="a-alert a-alert--ok">Listing deleted.</p> : null}
      {rows.length ? (
        <ListingsTable rows={rows} segments={LISTING_SEGMENTS.map(({ value, label }) => ({ value, label }))} />
      ) : (
        <div className="a-empty">
          <p>No listings yet. Add the first one, or import a bundle with npm run import:listings.</p>
          <Link className="a-btn a-btn--primary" href="/admin/listings/new">
            <Plus size={16} aria-hidden="true" /> New listing
          </Link>
        </div>
      )}
    </AdminShell>
  );
}
