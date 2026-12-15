import { readJson, respond, withAdmin } from "@/lib/admin-api";
import { getAdminSession } from "@/lib/auth";
import { createListing } from "@/lib/listings";

export async function POST(request) {
  return withAdmin(request, async () => {
    const session = await getAdminSession();
    return respond(await createListing(await readJson(request), { createdBy: session?.email }), 201);
  });
}
