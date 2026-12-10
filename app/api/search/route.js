import { NextResponse } from "next/server";
import { interpretQuery } from "@/lib/ai-search";
import { clientIp, isSameOrigin } from "@/lib/auth";

/**
 * POST /api/search  { "q": "Noida mein 3 BHK, 3 crore tak" }
 *
 * Turns a question into search filters, with AI (Groq) when GROQ_API_KEY is set and the
 * built-in reader otherwise. The search page ranks its results with the filters it gets back:
 *   { q, filters: { kind, deal, city, area, bhk, budget, ... }, hits: { [id]: [keyword] }, engine: "ai" | "basic" | "none" }
 */
export async function POST(request) {
  if (!(await isSameOrigin(request))) {
    return NextResponse.json({ error: "Please search from the Bainama website." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body.q !== "string") {
    return NextResponse.json({ error: "Type what you are looking for." }, { status: 400 });
  }
  const result = await interpretQuery(body.q, { ip: await clientIp() });
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
