import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "bainama_admin";
const sessionDuration = 8 * 60 * 60;

function sessionSecret() {
  return process.env.BAINAMA_ADMIN_SESSION_SECRET || process.env.BAINAMA_ADMIN_PASSWORD || "";
}

function sign(value) {
  return createHmac("sha256", sessionSecret()).update(value).digest("hex");
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function isAdminPasswordValid(candidate) {
  const password = process.env.BAINAMA_ADMIN_PASSWORD || "";
  if (!password || typeof candidate !== "string") return false;
  return safeEqual(candidate, password);
}

export function createAdminSession() {
  const expiresAt = Date.now() + sessionDuration * 1000;
  const payload = Buffer.from(String(expiresAt)).toString("base64url");
  return { value: `${payload}.${sign(payload)}`, maxAge: sessionDuration };
}

export async function isAdminAuthenticated() {
  const password = process.env.BAINAMA_ADMIN_PASSWORD;
  const secret = sessionSecret();
  if (!password || !secret) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value || "";
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra || !safeEqual(signature, sign(payload))) return false;

  const expiresAt = Number(Buffer.from(payload, "base64url").toString("utf8"));
  return Number.isFinite(expiresAt) && expiresAt > Date.now() && expiresAt <= Date.now() + sessionDuration * 1000 + 60_000;
}

export const adminCookieName = cookieName;
