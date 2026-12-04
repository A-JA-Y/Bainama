import Link from "next/link";
import { Plus } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { getArea } from "@/data/content/areas";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { dealLabel, isClosedPastGrace, listingPath, listingPrice, listingTitle, typeLabel } from "@/lib/listing-schema";
import { getAllListings } from "@/lib/listings";

export const metadata = { title: "Listings" };

export default async function AdminListings({ searchParams }) {
  const session = await requireAdminPage("/admin/listings");
  const deleted = (await searchParams).deleted;
  const listings = await getAllListings();
  return (
    <AdminShell
      active="listings"
      title="Commercial listings"
      description="Factories, warehouses, sheds, offices, shops and plots inspected by the team. Area pages go live once they have 3 or more live items."
      email={session.email}
      actions={
        <Link className="a-btn a-btn--primary" href="/admin/listings/new">
          <Plus size={16} aria-hidden="true" /> New listing
        </Link>
      }
    >
      {deleted ? <p className="a-alert a-alert--ok">Listing deleted.</p> : null}
      {listings.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th scope="col">Listing</th>
                <th scope="col">Type</th>
                <th scope="col">Price</th>
                <th scope="col">Status</th>
                <th scope="col">Verified</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => {
                const area = getArea(listing.area);
                const expired = isClosedPastGrace(listing);
                return (
                  <tr key={listing.id}>
                    <th scope="row">
                      <Link href={`/admin/listings/${listing.id}`}>{listingTitle(listing, area?.name)}</Link>
                      <span className="a-sub">
                        #{listing.id} · {[listing.locality, area?.name, listing.city].filter(Boolean).join(", ")}
                      </span>
                    </th>
                    <td>
                      {typeLabel(listing.type)} · {dealLabel(listing.deal)}
                    </td>
                    <td>{listingPrice(listing)}</td>
                    <td>
                      <span className={`a-pill a-pill--${listing.status === "live" ? "contacted" : "spam"}`}>{listing.status}</span>
                      {expired ? <span className="a-sub">Redirects to its area</span> : null}
                    </td>
                    <td>{formatDate(listing.dateVerified)}</td>
                    <td className="a-actions">
                      <Link href={`/admin/listings/${listing.id}`}>Edit</Link>
                      {!expired ? (
                        <a href={listingPath(listing)} target="_blank" rel="noopener">
                          View
                        </a>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="a-empty">
          <p>No listings yet. Add the first one after a site visit.</p>
          <Link className="a-btn a-btn--primary" href="/admin/listings/new">
            <Plus size={16} aria-hidden="true" /> New listing
          </Link>
        </div>
      )}
    </AdminShell>
  );
}
