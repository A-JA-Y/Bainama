import { readJson, withAdmin } from "@/lib/admin-api";
import { deleteLead, updateLead } from "@/lib/leads";

// Leads are private, so changing one does not refresh public pages.
function reply(outcome) {
  if (outcome?.error) return Response.json({ error: outcome.error }, { status: outcome.status || 400 });
  return Response.json(outcome);
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  return withAdmin(request, async () => reply(await updateLead(id, (await readJson(request)) || {})));
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  return withAdmin(request, async () => reply(await deleteLead(id)));
}
