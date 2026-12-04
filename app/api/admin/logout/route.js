import { NextResponse } from "next/server";
import { clearedSessionCookie, isSameOrigin } from "@/lib/auth";

export async function POST(request) {
  if (!(await isSameOrigin(request))) return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(clearedSessionCookie.name, clearedSessionCookie.value, clearedSessionCookie.options);
  return response;
}
