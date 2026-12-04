import { NextResponse } from "next/server";
import { clientIp, isSameOrigin } from "@/lib/auth";
import { addLead, normalizeLead } from "@/lib/leads";

// Simple per-IP limit: 8 enquiries per 10 minutes (kept in memory; IPs are not stored).
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 8;
const hits = new Map();

function limited(ip, now = Date.now()) {
  const recent = (hits.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (!times.some((time) => now - time < WINDOW_MS)) hits.delete(key);
  }
  return recent.length > LIMIT;
}

/** POST /api/leads — enquiries from every form on the public site. */
export async function POST(request) {
  if (!(await isSameOrigin(request))) {
    return NextResponse.json({ error: "Please send the form from the Bainama website." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Please fill in the form." }, { status: 400 });
  }
  // Honeypot: real visitors never see the "website" field. Pretend success to bots.
  if (body.website) return NextResponse.json({ ok: true });

  if (limited(await clientIp())) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes, or call us." }, { status: 429 });
  }
  const { lead, error, errors } = normalizeLead(body);
  if (error) return NextResponse.json({ error, errors }, { status: 400 });
  await addLead(lead);
  return NextResponse.json({ ok: true }, { status: 201 });
}
