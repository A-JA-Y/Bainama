import { NextResponse } from "next/server";
import { clearedSessionCookie, isSameOrigin, secureCookieFor } from "@/lib/auth";

export async function POST(request) {
  if (!(await isSameOrigin(request))) return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  const cookie = clearedSessionCookie({ secure: secureCookieFor(request) });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
