import { NextResponse } from "next/server";
import { readJson } from "@/lib/admin-api";
import {
  adminConfigStatus,
  clearLoginFailures,
  clientIp,
  isSameOrigin,
  loginBlocked,
  recordLoginFailure,
  secureCookieFor,
  sessionCookie,
  verifyCredentials,
} from "@/lib/auth";

export async function POST(request) {
  if (!(await isSameOrigin(request))) return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
  const ip = await clientIp();
  if (loginBlocked(ip)) {
    return NextResponse.json({ error: "Too many failed attempts. Try again in 15 minutes." }, { status: 429 });
  }
  const config = adminConfigStatus();
  if (!config.configured) {
    return NextResponse.json({ error: "Admin sign-in is not set up on this server yet. See the README." }, { status: 503 });
  }
  const body = await readJson(request);
  if (!verifyCredentials(body?.email, body?.password)) {
    recordLoginFailure(ip);
    return NextResponse.json({ error: "That email and password do not match." }, { status: 401 });
  }
  clearLoginFailures(ip);
  const cookie = sessionCookie(config.email, { secure: secureCookieFor(request) });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
