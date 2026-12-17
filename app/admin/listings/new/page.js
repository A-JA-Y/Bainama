import AdminShell from "@/components/admin/AdminShell";
import ListingEditor from "@/components/admin/ListingEditor";
import { AREAS } from "@/data/content/areas";
import { requireAdminPage } from "@/lib/auth";

export const metadata = { title: "New listing" };

export default async function NewListing() {
  const session = await requireAdminPage("/admin/listings/new");
  return (
    <AdminShell active="listings" title="New listing" description="Choose where the listing is filed, then fill in what you know. Only the city and a size are required." email={session.email}>
      <ListingEditor listing={null} areas={AREAS.map(({ slug, name, city }) => ({ slug, name, city }))} />
    </AdminShell>
  );
}
