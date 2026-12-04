import { readJson, respond, withAdmin } from "@/lib/admin-api";
import { deleteProject, updateProject } from "@/lib/projects";

export async function PUT(request, { params }) {
  const { slug } = await params;
  return withAdmin(request, async () => respond(await updateProject(slug, await readJson(request))));
}

export async function DELETE(request, { params }) {
  const { slug } = await params;
  return withAdmin(request, async () => respond(await deleteProject(slug)));
}
