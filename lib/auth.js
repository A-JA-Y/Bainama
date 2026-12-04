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

export function sessionCookie(email) {
  return {
    name: SESSION_COOKIE,
    value: createSessionToken(email),
    options: {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  };
}

export const clearedSessionCookie = {
  name: SESSION_COOKIE,
  value: "",
  options: { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 },
};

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
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// --- Login throttling (per client IP, in memory) ---------------------------
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

export async function clientIp() {
  const headerList = await headers();
  return (headerList.get("x-forwarded-for") || "").split(",")[0].trim() || headerList.get("x-real-ip") || "local";
}

export function loginBlocked(ip, now = Date.now()) {
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) return false;
  return entry.count >= MAX_FAILURES;
}

export function recordLoginFailure(ip, now = Date.now()) {
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) attempts.set(ip, { first: now, count: 1 });
  else entry.count += 1;
  if (attempts.size > 5000) attempts.clear();
}

export function clearLoginFailures(ip) {
  attempts.delete(ip);
}
