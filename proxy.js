import { NextResponse } from "next/server";
import { SESSION_COOKIE, safeEqual, verifySessionToken } from "@/lib/session-token";

/**
 * 1. Optional staging lock: set BAINAMA_STAGING_PASSWORD to put the whole
 *    site behind HTTP Basic auth (any user name, that password).
 * 2. Admin pages: no valid session cookie -> redirect to /admin/login.
 *    (Pages and API routes check the session again themselves.)
 */
export function proxy(request) {
  const stagingPassword = process.env.BAINAMA_STAGING_PASSWORD || "";
  if (stagingPassword) {
    const [scheme, encoded] = (request.headers.get("authorization") || "").split(" ");
    let allowed = false;
    if (scheme === "Basic" && encoded) {
      try {
        const decoded = Buffer.from(encoded, "base64").toString("utf8");
        allowed = safeEqual(decoded.slice(decoded.indexOf(":") + 1), stagingPassword);
      } catch {
        allowed = false;
      }
    }
    if (!allowed) {
      return new NextResponse("Authentication required", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Bainama staging", charset="UTF-8"', "X-Robots-Tag": "noindex" },
      });
    }
  }

  const { pathname, search } = request.nextUrl;
  if ((pathname === "/admin" || pathname.startsWith("/admin/")) && pathname !== "/admin/login") {
    if (!verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)) {
      // Behind nginx, build the address from the forwarded host so the redirect never points at localhost:3000.
      const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
      const proto = (request.headers.get("x-forwarded-proto") || "").split(",")[0].trim() || request.nextUrl.protocol.replace(":", "");
      const url = new URL("/admin/login", host ? `${proto}://${host}` : request.url);
      url.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
