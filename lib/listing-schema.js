// Commercial listing vocabulary (from the "Listing fields" sheet). Safe to import anywhere.
import { formatInr } from "@/lib/format";

export const LISTING_TYPES = [
  { value: "factory", label: "Factory", plural: "Factories" },
  { value: "warehouse", label: "Warehouse", plural: "Warehouses" },
  { value: "shed", label: "Industrial shed", plural: "Industrial sheds" },
  { value: "industrial-plot", label: "Industrial plot", plural: "Industrial plots" },
  { value: "plot", label: "Residential plot", plural: "Residential plots" },
  { value: "office", label: "Office space", plural: "Office spaces" },
  { value: "coworking", label: "Coworking space", plural: "Coworking spaces" },
  { value: "shop", label: "Shop", plural: "Shops" },
  { value: "showroom", label: "Showroom", plural: "Showrooms" },
];
export const LISTING_DEALS = [
  { value: "sale", label: "For sale" },
  { value: "rent", label: "For rent" },
  { value: "pre-leased", label: "Pre-leased" },
];
export const AUTHORITIES = [
  { value: "Noida", label: "Noida Authority" },
  { value: "GNIDA", label: "Greater Noida Authority (GNIDA)" },
  { value: "YEIDA", label: "Yamuna Expressway Authority (YEIDA)" },
];
export const LISTING_STATUSES = [
  { value: "live", label: "Live" },
  { value: "leased", label: "Leased" },
  { value: "sold", label: "Sold" },
];
export const LISTING_CITIES = ["Noida", "Greater Noida", "Yamuna Expressway"];

/** Leased/sold listings stay visible (marked) for this many days, then redirect to their area. */
export const CLOSED_LISTING_GRACE_DAYS = 30;

export const typeLabel = (value) => LISTING_TYPES.find((item) => item.value === value)?.label || value;
export const dealLabel = (value) => LISTING_DEALS.find((item) => item.value === value)?.label || value;

export function listingPath(listing) {
  return `/listing/${listing.id}-${listing.type}-${listing.area || "noida"}`;
}

export function listingTitle(listing, areaName) {
  if (listing.title) return listing.title;
  const where = areaName || listing.locality || listing.city;
  return `${typeLabel(listing.type)} ${dealLabel(listing.deal).toLowerCase()} in ${where}`;
}

export function listingPrice(listing) {
  if (listing.deal === "rent") {
    return listing.rentMonthly ? `${formatInr(listing.rentMonthly)} / month` : "Rent on request";
  }
  return listing.price ? formatInr(listing.price) : "Price on request";
}

/** Price (or monthly rent) per square metre of covered area, falling back to plot area. */
export function listingRatePerSqm(listing) {
  const area = listing.coveredAreaSqm || listing.plotAreaSqm;
  const amount = listing.deal === "rent" ? listing.rentMonthly : listing.price;
  return area && amount ? amount / area : null;
}

export function isClosedPastGrace(listing, now = Date.now()) {
  if (listing.status === "live" || !listing.statusChangedAt) return false;
  const changed = new Date(listing.statusChangedAt).getTime();
  return now - changed > CLOSED_LISTING_GRACE_DAYS * 24 * 60 * 60 * 1000;
}
