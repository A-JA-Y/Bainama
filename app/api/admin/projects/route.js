import { readJson, respond, withAdmin } from "@/lib/admin-api";
import { createProject } from "@/lib/projects";

export async function POST(request) {
  return withAdmin(request, async () => respond(await createProject(await readJson(request)), 201));
}
