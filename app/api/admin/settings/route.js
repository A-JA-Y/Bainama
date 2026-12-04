import { readJson, respond, withAdmin } from "@/lib/admin-api";
import { saveSettings } from "@/lib/settings";

export async function PUT(request) {
  return withAdmin(request, async () => respond({ settings: await saveSettings(await readJson(request)) }));
}
