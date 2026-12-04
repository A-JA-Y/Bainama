import "server-only";
import { revalidatePath } from "next/cache";
import { guardAdminRequest } from "@/lib/auth";

/** Runs an admin API handler after the session and same-origin checks. */
export async function withAdmin(request, handler) {
  const denied = await guardAdminRequest(request);
  if (denied) return denied;
  try {
    return await handler();
  } catch (error) {
    console.error("[admin]", error);
    return Response.json({ error: "Something went wrong while saving. Please try again." }, { status: 500 });
  }
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

/** Turn a data-layer result into a response; refresh the public site after a successful change. */
export function respond(outcome, successStatus = 200) {
  if (outcome?.error) return Response.json({ error: outcome.error }, { status: outcome.status || 400 });
  revalidatePath("/", "layout");
  return Response.json(outcome ?? { ok: true }, { status: successStatus });
}
