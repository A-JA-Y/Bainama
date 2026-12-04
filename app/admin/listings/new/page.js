import AdminShell from "@/components/admin/AdminShell";
import ListingEditor from "@/components/admin/ListingEditor";
import { AREAS } from "@/data/content/areas";
import { requireAdminPage } from "@/lib/auth";

export const metadata = { title: "New listing" };

export default async function NewListing() {
  const session = await requireAdminPage("/admin/listings/new");
  return (
    <AdminShell active="listings" title="New listing" description="Record what you saw at the site visit." email={session.email}>
      <ListingEditor listing={null} areas={AREAS.map(({ slug, name, city }) => ({ slug, name, city }))} />
    </AdminShell>
  );
}
