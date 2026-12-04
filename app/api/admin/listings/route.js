import { readJson, respond, withAdmin } from "@/lib/admin-api";
import { createListing } from "@/lib/listings";

export async function POST(request) {
  return withAdmin(request, async () => respond(await createListing(await readJson(request)), 201));
}
