// Commercial listing vocabulary (from the "Listing fields" sheet). Safe to import anywhere.
import { formatInr } from "@/lib/format";

// `group` is the broad class (the schema's `propertyType`); `value` is the specific category.
export const PROPERTY_GROUPS = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
  { value: "others", label: "Others" },
];
export const LISTING_TYPES = [
  // Residential
  { value: "flat", label: "Flat / apartment", plural: "Flats and apartments", group: "residential" },
  { value: "builder-floor", label: "Builder floor", plural: "Builder floors", group: "residential" },
  { value: "penthouse", label: "Penthouse", plural: "Penthouses", group: "residential" },
  { value: "studio", label: "Studio apartment", plural: "Studio apartments", group: "residential" },
  { value: "house-villa", label: "House / villa", plural: "Houses and villas", group: "residential" },
  { value: "plot", label: "Residential plot", plural: "Residential plots", group: "residential" },
  // Commercial
  { value: "office", label: "Office space", plural: "Office spaces", group: "commercial" },
  { value: "it-ites", label: "IT / ITES space", plural: "IT / ITES spaces", group: "commercial" },
  { value: "coworking", label: "Coworking space", plural: "Coworking spaces", group: "commercial" },
  { value: "shop", label: "Shop", plural: "Shops", group: "commercial" },
  { value: "showroom", label: "Showroom", plural: "Showrooms", group: "commercial" },
  { value: "commercial-plot", label: "Commercial plot", plural: "Commercial plots", group: "commercial" },
  { value: "hospital", label: "Hospital / clinic", plural: "Hospitals and clinics", group: "commercial" },
  { value: "institutional", label: "Institutional (school, college)", plural: "Institutional properties", group: "commercial" },
  // Industrial
  { value: "factory", label: "Factory", plural: "Factories", group: "industrial" },
  { value: "warehouse", label: "Warehouse", plural: "Warehouses", group: "industrial" },
  { value: "shed", label: "Industrial shed", plural: "Industrial sheds", group: "industrial" },
  { value: "industrial-plot", label: "Industrial plot", plural: "Industrial plots", group: "industrial" },
  { value: "cold-storage", label: "Cold storage", plural: "Cold storages", group: "industrial" },
  // Others
  { value: "agricultural-land", label: "Agricultural land", plural: "Agricultural land", group: "others" },
  { value: "farm-house", label: "Farm house", plural: "Farm houses", group: "others" },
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
  { value: "draft", label: "Draft (hidden)" },
  { value: "live", label: "Live" },
  { value: "leased", label: "Leased" },
  { value: "sold", label: "Sold" },
];
export const LISTING_CITIES = ["Noida", "Greater Noida", "Yamuna Expressway"];

export const FURNISHINGS = [
  { value: "", label: "Not applicable" },
  { value: "unfurnished", label: "Unfurnished" },
  { value: "semi-furnished", label: "Semi-furnished" },
  { value: "fully-furnished", label: "Fully furnished" },
];
export const FACINGS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"].map((value) => ({
  value,
  label: value.replace(/(^|-)(\w)/g, (_, dash, letter) => `${dash ? " " : ""}${letter.toUpperCase()}`),
}));
export const POSSESSION_STATUSES = [
  { value: "ready_to_move", label: "Ready to move" },
  { value: "under_construction", label: "Under construction" },
  { value: "vacant_plot", label: "Vacant plot / land" },
];
export const OWNERSHIPS = [
  { value: "", label: "Not known" },
  { value: "leasehold", label: "Leasehold (authority allotment)" },
  { value: "freehold", label: "Freehold" },
  { value: "power-of-attorney", label: "Power of attorney" },
  { value: "co-operative-society", label: "Co-operative society" },
];
export const AREA_UNITS = [
  { value: "sqm", label: "sq m", sqm: 1 },
  { value: "sqft", label: "sq ft", sqm: 0.09290304 },
  { value: "sqyd", label: "sq yd", sqm: 0.83612736 },
  { value: "acre", label: "acre", sqm: 4046.8564224 },
];
/** Convert an area in any supported unit to square metres. */
export function toSqm(value, unit = "sqm") {
  const factor = AREA_UNITS.find((item) => item.value === unit)?.sqm;
  return value && factor ? Math.round(value * factor * 100) / 100 : null;
}

/** Suggested amenities per broad group, shown as tick-boxes in the admin. */
export const AMENITY_SUGGESTIONS = {
  residential: ["Lift", "Power backup", "Reserved parking", "Visitor parking", "Gated society", "24x7 security", "CCTV", "Clubhouse", "Swimming pool", "Gym", "Children's play area", "Park", "Piped gas", "Water supply 24x7", "Rainwater harvesting", "Metro nearby", "School nearby", "Hospital nearby"],
  commercial: ["Lift", "Power backup", "Central AC", "Reserved parking", "Visitor parking", "24x7 security", "CCTV", "Fire safety", "Cafeteria", "Conference room", "Reception", "Metro nearby", "Main road facing"],
  industrial: ["Power backup", "Fire safety", "24x7 security", "CCTV", "Truck parking", "Loading dock", "Wide approach road", "Worker amenities", "Effluent treatment", "Weighbridge", "Crane", "Boundary wall"],
  others: ["Boundary wall", "Borewell", "Electricity connection", "Road access", "Fencing", "Farmhouse / caretaker room", "Orchard", "Near highway"],
};

/** Leased/sold listings stay visible (marked) for this many days, then redirect to their area. */
export const CLOSED_LISTING_GRACE_DAYS = 30;

export const typeLabel = (value) => LISTING_TYPES.find((item) => item.value === value)?.label || value;
/** The broad class (residential, commercial, industrial, others) of a category. */
export const groupOf = (type) => LISTING_TYPES.find((item) => item.value === type)?.group || "others";
export const dealLabel = (value) => LISTING_DEALS.find((item) => item.value === value)?.label || value;

export function listingPath(listing) {
  return `/listing/${listing.id}-${listing.type}-${listing.area || "noida"}`;
}

/** "3 BHK flat for sale in Sector 62", used when a listing has no title of its own. */
export function listingTitle(listing, areaName) {
  if (listing.title) return listing.title;
  const where = areaName || listing.locality || listing.city;
  const kind = listing.bedrooms && ["flat", "builder-floor", "penthouse", "house-villa"].includes(listing.type)
    ? `${listing.bedrooms} BHK ${typeLabel(listing.type).split("/")[0].trim().toLowerCase()}`
    : typeLabel(listing.type);
  return `${kind} ${dealLabel(listing.deal).toLowerCase()} in ${where}`;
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
  if (listing.status === "live" || listing.status === "draft" || !listing.statusChangedAt) return false;
  const changed = new Date(listing.statusChangedAt).getTime();
  return now - changed > CLOSED_LISTING_GRACE_DAYS * 24 * 60 * 60 * 1000;
}

/** The hub a listing type belongs to (for breadcrumbs and "more like this" links). */
const TYPE_HUBS = {
  factory: { name: "Factories", path: "/factories" },
  shed: { name: "Factories", path: "/factories" },
  warehouse: { name: "Warehouses", path: "/warehouses" },
  plot: { name: "Plots", path: "/plots" },
  flat: { name: "Homes", path: "/homes" },
  "builder-floor": { name: "Homes", path: "/homes" },
  penthouse: { name: "Homes", path: "/homes" },
  studio: { name: "Homes", path: "/homes" },
  "house-villa": { name: "Homes", path: "/homes" },
  "farm-house": { name: "Plots", path: "/plots" },
  "agricultural-land": { name: "Plots", path: "/plots" },
  "commercial-plot": { name: "Plots", path: "/plots" },
  "cold-storage": { name: "Warehouses", path: "/warehouses" },
  "industrial-plot": { name: "Plots", path: "/plots" },
  office: { name: "Commercial property", path: "/commercial-property" },
  coworking: { name: "Commercial property", path: "/commercial-property" },
  shop: { name: "Commercial property", path: "/commercial-property" },
  showroom: { name: "Commercial property", path: "/commercial-property" },
};

export function listingHub(type) {
  return TYPE_HUBS[type] || TYPE_HUBS.office;
}

/** Where a closed listing redirects once its grace period ends: its area page, else its hub. */
export function closedListingTarget(listing) {
  return listing.area ? `/areas/${listing.area}` : listingHub(listing.type).path;
}
