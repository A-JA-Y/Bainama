// Signed admin session tokens. Pure Node crypto so that proxy.js can use it too.
import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "bainama_admin";
export const SESSION_TTL_SECONDS = 8 * 60 * 60;

export function sessionSecret() {
  const secret = process.env.BAINAMA_ADMIN_SESSION_SECRET || "";
  if (secret.length >= 32) return secret;
  // Development convenience only: never accept a weak or missing secret in production.
  if (process.env.NODE_ENV !== "production") {
    const fallback = process.env.BAINAMA_ADMIN_PASSWORD_HASH || process.env.BAINAMA_ADMIN_PASSWORD || "";
    return fallback ? `dev-session-secret:${fallback}` : "";
  }
  return "";
}

function sign(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createSessionToken(email, now = Date.now()) {
  const secret = sessionSecret();
  if (!secret) throw new Error("Admin session secret is not configured.");
  const payload = Buffer.from(
    JSON.stringify({ e: email, iat: Math.floor(now / 1000), exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS }),
  ).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

/** Returns `{ email }` for a valid, unexpired token, otherwise null. */
export function verifySessionToken(token, now = Date.now()) {
  const secret = sessionSecret();
  if (!secret || typeof token !== "string") return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  if (!safeEqual(signature, sign(payload, secret))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    const seconds = Math.floor(now / 1000);
    if (typeof data.exp !== "number" || data.exp < seconds || data.exp > seconds + SESSION_TTL_SECONDS + 60) return null;
    if (typeof data.e !== "string" || !data.e) return null;
    return { email: data.e };
  } catch {
    return null;
  }
}
