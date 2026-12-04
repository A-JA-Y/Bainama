// Small, dependency-free sanitisers used by every admin and public write.

export function str(value, max = 200) {
  if (value === null || value === undefined) return "";
  return String(value).replace(/\u0000/g, "").trim().slice(0, max);
}

/** Multi-line text: keeps line breaks, trims each line. */
export function text(value, max = 5000) {
  return str(value, max)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

export function num(value, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(String(value).replace(/,/g, ""));
  if (!Number.isFinite(number) || number < min || number > max) return null;
  return number;
}

export function bool(value) {
  return value === true || value === "true" || value === "on" || value === 1 || value === "1";
}

export function oneOf(value, allowed, fallback = allowed[0]) {
  return allowed.includes(value) ? value : fallback;
}

export function list(value, mapItem, max = 50) {
  if (!Array.isArray(value)) return [];
  return value.map(mapItem).filter((item) => item !== null && item !== undefined && item !== "").slice(0, max);
}

export function webUrl(value) {
  const candidate = str(value, 500);
  if (!candidate) return "";
  try {
    const url = new URL(candidate);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

/** Image reference: a site-relative path we serve, or an http(s) URL. */
export function imageRef(value) {
  const candidate = str(value, 500);
  if (!candidate) return "";
  if (candidate.startsWith("/")) {
    return /^\/(projects|media|images)\/[A-Za-z0-9._\-/]+$/.test(candidate) && !candidate.includes("..")
      ? candidate
      : "";
  }
  return webUrl(candidate);
}

export function isoDate(value) {
  const candidate = str(value, 30);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return "";
  const date = new Date(`${candidate}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? "" : candidate;
}

export function email(value) {
  const candidate = str(value, 160).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate) ? candidate : "";
}

/** Indian or international phone number: digits with optional leading +. */
export function phone(value) {
  const candidate = str(value, 30).replace(/[\s()-]/g, "");
  return /^\+?\d{7,15}$/.test(candidate) ? candidate : "";
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}
