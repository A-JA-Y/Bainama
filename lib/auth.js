import "server-only";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  safeEqual,
  sessionSecret,
  verifySessionToken,
} from "@/lib/session-token";

/**
 * Admin credentials come from environment variables:
 *   BAINAMA_ADMIN_EMAIL            the admin's login email
 *   BAINAMA_ADMIN_PASSWORD_HASH    scrypt hash from `npm run hash-password` (preferred)
 *   BAINAMA_ADMIN_PASSWORD         plain password (accepted for local development)
 *   BAINAMA_ADMIN_SESSION_SECRET   32+ random characters used to sign sessions
 */
export function adminConfigStatus() {
  const email = (process.env.BAINAMA_ADMIN_EMAIL || "").trim().toLowerCase();
  const hasPassword = Boolean(process.env.BAINAMA_ADMIN_PASSWORD_HASH || process.env.BAINAMA_ADMIN_PASSWORD);
  const hasSecret = Boolean(sessionSecret());
  return { email, configured: Boolean(email && hasPassword && hasSecret), hasPassword, hasSecret };
}

function verifyPassword(candidate) {
  const hash = process.env.BAINAMA_ADMIN_PASSWORD_HASH || "";
  if (hash) {
    // Format: scrypt:N:r:p:salt(base64url):key(base64url)
    const [scheme, n, r, p, salt, key] = hash.split(":");
    if (scheme !== "scrypt" || !salt || !key) return false;
    const expected = Buffer.from(key, "base64url");
    const derived = scryptSync(String(candidate), Buffer.from(salt, "base64url"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem: 256 * 1024 * 1024,
    });
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  }
  const plain = process.env.BAINAMA_ADMIN_PASSWORD || "";
  return Boolean(plain) && safeEqual(String(candidate), plain);
}

export function verifyCredentials(email, password) {
  const config = adminConfigStatus();
  if (!config.configured || typeof email !== "string" || typeof password !== "string") return false;
  // Always run the password check so timing does not reveal whether the email matched.
  const passwordOk = verifyPassword(password);
  return safeEqual(email.trim().toLowerCase(), config.email) && passwordOk;
}

/**
 * Whether to mark the cookie `Secure`. A Secure cookie is dropped by the browser on plain http, which
 * makes sign-in "succeed" and then bounce back to the login page, so follow how the visitor actually
 * connected (nginx passes X-Forwarded-Proto). BAINAMA_COOKIE_SECURE=true|false overrides this.
 */
export function secureCookieFor(request) {
  const override = (process.env.BAINAMA_COOKIE_SECURE || "").trim().toLowerCase();
  if (override === "true" || override === "false") return override === "true";
  const forwarded = (request?.headers.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();
  if (forwarded) return forwarded === "https";
  return request?.nextUrl?.protocol === "https:";
}

export function sessionCookie(email, { secure = false } = {}) {
  return {
    name: SESSION_COOKIE,
    value: createSessionToken(email),
    options: {
      httpOnly: true,
      sameSite: "strict",
      secure,
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  };
}

export function clearedSessionCookie({ secure = false } = {}) {
  return { name: SESSION_COOKIE, value: "", options: { httpOnly: true, sameSite: "strict", secure, path: "/", maxAge: 0 } };
}

export async function getAdminSession() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** For admin pages: redirect to the login page when there is no valid session. */
export async function requireAdminPage(nextPath = "/admin") {
  const session = await getAdminSession();
  if (!session) redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  return session;
}

/**
 * For admin API routes. Returns an error Response, or null when the request
 * is authenticated and comes from our own origin (CSRF defence in depth on
 * top of the SameSite=Strict cookie).
 */
export async function guardAdminRequest(request) {
  if (!["GET", "HEAD"].includes(request.method) && !(await isSameOrigin(request))) {
    return Response.json({ error: "Cross-site request blocked." }, { status: 403 });
  }
  if (!(await getAdminSession())) {
    return Response.json({ error: "Please sign in again." }, { status: 401 });
  }
  return null;
}

export async function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const headerList = await headers();
  const allowed = new Set([headerList.get("x-forwarded-host"), headerList.get("host")].filter(Boolean));
  // Also accept the public site address, so a proxy that rewrites the Host header cannot lock the admin out.
  try {
    const site = new URL(process.env.NEXT_PUBLIC_SITE_URL || "").host;
    allowed.add(site);
    allowed.add(site.startsWith("www.") ? site.slice(4) : `www.${site}`);
  } catch {
    // no site address configured
  }
  try {
    return allowed.has(new URL(origin).host);
  } catch {
    return false;
  }
}

// --- Login throttling (in memory) -------------------------------------------
// Per client: 5 failures per 15 minutes. Site-wide: 50 failures per 15 minutes,
// so forging a new X-Forwarded-For on every try cannot buy unlimited guesses.
// While sign-in is paused, sessions that already exist keep working.
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const MAX_FAILURES_ALL_CLIENTS = 50;
let allClients = { first: 0, count: 0 };

export async function clientIp() {
  const headerList = await headers();
  return (headerList.get("x-forwarded-for") || "").split(",")[0].trim() || headerList.get("x-real-ip") || "local";
}

export function loginBlocked(ip, now = Date.now()) {
  if (now - allClients.first <= WINDOW_MS && allClients.count >= MAX_FAILURES_ALL_CLIENTS) return true;
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) return false;
  return entry.count >= MAX_FAILURES;
}

export function recordLoginFailure(ip, now = Date.now()) {
  if (now - allClients.first > WINDOW_MS) allClients = { first: now, count: 0 };
  allClients.count += 1;
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) attempts.set(ip, { first: now, count: 1 });
  else entry.count += 1;
  if (attempts.size > 1000) {
    for (const [key, value] of attempts) if (now - value.first > WINDOW_MS) attempts.delete(key);
  }
}

export function clearLoginFailures(ip) {
  attempts.delete(ip);
}
