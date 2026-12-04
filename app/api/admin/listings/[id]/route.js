import { readJson, respond, withAdmin } from "@/lib/admin-api";
import { deleteListing, updateListing } from "@/lib/listings";

export async function PUT(request, { params }) {
  const { id } = await params;
  return withAdmin(request, async () => respond(await updateListing(id, await readJson(request))));
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  return withAdmin(request, async () => respond(await deleteListing(id)));
}
