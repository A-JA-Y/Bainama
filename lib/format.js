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
