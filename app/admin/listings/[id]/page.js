import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ListingEditor from "@/components/admin/ListingEditor";
import { AREAS, getArea } from "@/data/content/areas";
import { requireAdminPage } from "@/lib/auth";
import { listingTitle } from "@/lib/listing-schema";
import { getListing } from "@/lib/listings";

export const metadata = { title: "Edit listing" };

export default async function EditListing({ params, searchParams }) {
  const { id } = await params;
  const session = await requireAdminPage(`/admin/listings/${id}`);
  const listing = /^\d+$/.test(id) ? await getListing(id) : null;
  if (!listing) notFound();
  const created = (await searchParams).created;
  return (
    <AdminShell active="listings" title={listingTitle(listing, getArea(listing.area)?.name)} description={`Listing #${listing.id}`} email={session.email}>
      {created ? <p className="a-alert a-alert--ok">Listing created.</p> : null}
      <ListingEditor key={listing.id} listing={listing} areas={AREAS.map(({ slug, name, city }) => ({ slug, name, city }))} />
    </AdminShell>
  );
}
