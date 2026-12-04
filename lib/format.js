// Formatting helpers shared by server and client components.

const CRORE = 10000000;
const LAKH = 100000;

/** Format rupees the Indian way: ₹2.4 Cr, ₹67 Lakh, ₹45,000. */
export function formatInr(amount, { compact = true } = {}) {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return "";
  if (compact && value >= CRORE) return `₹${trimZeros((value / CRORE).toFixed(2))} Cr`;
  if (compact && value >= LAKH) return `₹${trimZeros((value / LAKH).toFixed(2))} Lakh`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function trimZeros(text) {
  return text.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
}

export function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString("en-IN") : "";
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-04" -> "4 Dec 2026". Returns "" for empty or invalid input. */
const IST_OFFSET_MS = 330 * 60 * 1000;

/** "4 Dec 2026". Plain dates (YYYY-MM-DD) as written; timestamps on the Indian calendar. */
export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const timestamp = value instanceof Date || /T\d/.test(String(value));
  const day = timestamp ? new Date(date.getTime() + IST_OFFSET_MS) : date;
  return `${day.getUTCDate()} ${months[day.getUTCMonth()]} ${day.getUTCFullYear()}`;
}

export function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function titleCase(value) {
  return String(value || "").replace(/\b([a-z])/g, (match) => match.toUpperCase());
}

/** Monthly EMI for a reducing-balance loan. */
export function emi(principal, annualRatePercent, months) {
  const p = Number(principal);
  const n = Number(months);
  const r = Number(annualRatePercent) / 12 / 100;
  if (!(p > 0) || !(n > 0)) return 0;
  if (!(r > 0)) return p / n;
  const factor = (1 + r) ** n;
  return (p * r * factor) / (factor - 1);
}

export function hostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function plural(count, one, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

/** One spelling for price words, whoever typed them: "onwards", "Lakh", "all inclusive". */
export function tidyPrice(value) {
  if (!value) return value;
  return String(value)
    .replace(/\bOnwards\b/g, "onwards")
    .replace(/\bLa(?:c|kh)s?(\*?)(?=\s|$)/g, "Lakh$1")
    .replace(/\bAll Inclusive\b/g, "all inclusive");
}

const NBSP = "\u00a0";

/**
 * Keep a number with its unit ("3 BHK", "1,250 sq ft", "₹1.2 Cr", "35 km") so a line never breaks between them.
 */
export function keepUnits(value) {
  if (value === null || value === undefined || value === "") return value;
  return String(value)
    .replace(/\bsq\.?\s(ft|m|yd|mt)\b/gi, `sq${NBSP}$1`)
    .replace(/(\d)\s+(BHK|RK|sq\b|sqft|Cr\b|Crore|Lakh|Mn\b|acres?|km\b|mins?\b|minutes|storeys|floors|towers)/gi, `$1${NBSP}$2`)
    .replace(/(\d)\s?(-|–|to)\s?(\d)/g, (match, a, sep, b) => (sep === "to" ? `${a}${NBSP}to${NBSP}${b}` : `${a}${sep}${b}`));
}

/** ["Noida", "Pune", "Mumbai"] -> "Noida, Pune and Mumbai". */
export function joinWithAnd(items) {
  const list = items.filter(Boolean);
  return list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0] || "";
}
