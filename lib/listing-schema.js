// Listing vocabulary: the site structure (segment → deal → type) and the field options.
// Safe to import anywhere.
import { formatInr, formatNumber, slugify } from "@/lib/format";

// `group` is the broad class stored as the schema's `propertyType`.
export const PROPERTY_GROUPS = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
  { value: "others", label: "Others" },
];

/**
 * Every kind of property a listing can be. `value` is stored as the schema's `category`.
 * `segment` is where the type sits in the site structure when it is for sale or rent;
 * `short` is the name used on filter buttons.
 */
export const LISTING_TYPES = [
  // Commercial
  { value: "office", label: "Office space", short: "Office", plural: "Office spaces", group: "commercial", segment: "commercial" },
  { value: "retail", label: "Retail space", short: "Retail", plural: "Retail spaces", group: "commercial", segment: "commercial" },
  { value: "shop", label: "Shop", short: "Shop", plural: "Shops", group: "commercial", segment: "commercial" },
  { value: "showroom", label: "Showroom", short: "Showroom", plural: "Showrooms", group: "commercial", segment: "commercial" },
  { value: "it-ites", label: "IT / ITES space", short: "IT / ITES", plural: "IT / ITES spaces", group: "commercial", segment: "commercial" },
  { value: "commercial-building", label: "Commercial building", short: "Commercial building", plural: "Commercial buildings", group: "commercial", segment: "commercial" },
  { value: "commercial-plot", label: "Commercial plot", short: "Commercial plot", plural: "Commercial plots", group: "commercial", segment: "commercial" },
  { value: "coworking", label: "Coworking space", short: "Coworking", plural: "Coworking spaces", group: "commercial", segment: "commercial" },
  { value: "hospital", label: "Hospital / clinic", short: "Hospital / clinic", plural: "Hospitals and clinics", group: "commercial", segment: "commercial" },
  { value: "institutional", label: "Institutional (school, college)", short: "Institutional", plural: "Institutional properties", group: "commercial", segment: "commercial" },
  // Industrial
  { value: "factory", label: "Factory", short: "Factory", plural: "Factories", group: "industrial", segment: "industrial" },
  { value: "industrial-plot", label: "Industrial plot", short: "Plot", plural: "Industrial plots", group: "industrial", segment: "industrial" },
  { value: "shed", label: "Industrial shed", short: "Shed", plural: "Industrial sheds", group: "industrial", segment: "industrial" },
  { value: "office-building", label: "Office building", short: "Office Building", plural: "Office buildings", group: "industrial", segment: "industrial" },
  { value: "industrial-building", label: "Industrial building", short: "Industrial Building", plural: "Industrial buildings", group: "industrial", segment: "industrial" },
  // Warehouse
  { value: "warehouse", label: "Warehouse", short: "Warehouse", plural: "Warehouses", group: "industrial", segment: "warehouse" },
  { value: "cold-storage", label: "Cold storage", short: "Cold storage", plural: "Cold storages", group: "industrial", segment: "warehouse" },
  // Residential
  { value: "flat", label: "Flat / apartment", short: "Flat", plural: "Flats and apartments", group: "residential", segment: "residential" },
  { value: "builder-floor", label: "Builder floor", short: "Builder floor", plural: "Builder floors", group: "residential", segment: "residential" },
  { value: "penthouse", label: "Penthouse", short: "Penthouse", plural: "Penthouses", group: "residential", segment: "residential" },
  { value: "studio", label: "Studio apartment", short: "Studio", plural: "Studio apartments", group: "residential", segment: "residential" },
  { value: "house-villa", label: "House / villa", short: "House / villa", plural: "Houses and villas", group: "residential", segment: "residential" },
  { value: "plot", label: "Residential plot", short: "Residential plot", plural: "Residential plots", group: "residential", segment: "residential" },
  // Others
  { value: "agricultural-land", label: "Agricultural land", short: "Agricultural land", plural: "Agricultural land", group: "others", segment: "others" },
  { value: "farm-house", label: "Farm house", short: "Farm house", plural: "Farm houses", group: "others", segment: "others" },
];

/** `option` is the wording of the choice ("Buy", "Rent / Lease"). */
export const LISTING_DEALS = [
  { value: "sale", label: "For sale", option: "Buy" },
  { value: "rent", label: "For rent", option: "Rent / Lease" },
  { value: "pre-leased", label: "Preleased", option: "Buy (preleased)" },
];
/** The Buy or Rent / Lease choice on the segment pages; `value` is what the page address carries (?mode=buy). */
export const DEAL_MODES = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent / Lease" },
];

/**
 * The site structure: City / Location → segment → Buy or Rent / Lease → type.
 *   noun       what one listing in the segment is called in a sentence (nounPlural: several)
 *   deals      what a listing in the segment can be offered for
 *   types      the type options, in the order they are shown; a single type means no type choice
 *   moreTypes  other kinds that belong here: listed under "All", and selectable in the admin
 *   families   kinds that are filed under one of the type options (an IT / ITES floor is a preleased Office)
 *   browse     has a public page at /listings/<segment>
 * A listing's segment is worked out from its type and deal (see segmentOf), never typed in.
 */
export const LISTING_SEGMENTS = [
  {
    value: "commercial",
    label: "Commercial",
    noun: "commercial property",
    nounPlural: "commercial properties",
    deals: ["sale", "rent"],
    types: ["office", "retail", "shop", "showroom", "it-ites"],
    moreTypes: ["commercial-building", "commercial-plot", "coworking", "hospital", "institutional"],
    browse: true,
  },
  {
    value: "industrial",
    label: "Industrial",
    noun: "industrial property",
    nounPlural: "industrial properties",
    deals: ["sale", "rent"],
    types: ["factory", "industrial-plot", "shed", "office-building", "industrial-building"],
    moreTypes: [],
    browse: true,
  },
  { value: "warehouse", label: "Warehouse", noun: "warehouse", nounPlural: "warehouses", deals: ["sale", "rent"], types: ["warehouse"], moreTypes: ["cold-storage"], browse: true },
  {
    value: "preleased",
    label: "Preleased",
    noun: "preleased property",
    nounPlural: "preleased properties",
    deals: ["pre-leased"],
    types: ["office", "retail", "warehouse"],
    // Anything let to a tenant can be sold preleased, so every commercial and industrial kind can be chosen.
    moreTypes: ["it-ites", "coworking", "shop", "showroom", "commercial-building", "hospital", "institutional", "industrial-building", "shed", "factory", "office-building", "cold-storage"],
    families: { office: ["it-ites", "coworking", "office-building"], retail: ["shop", "showroom"], warehouse: ["cold-storage"] },
    browse: true,
  },
  {
    value: "residential",
    label: "Residential",
    noun: "home",
    nounPlural: "homes",
    deals: ["sale", "rent"],
    types: ["flat", "builder-floor", "penthouse", "studio", "house-villa", "plot"],
    moreTypes: [],
    browse: false,
  },
  { value: "others", label: "Land and farm houses", noun: "land or farm house", nounPlural: "land and farm houses", deals: ["sale", "rent"], types: ["agricultural-land", "farm-house"], moreTypes: [], browse: false },
];
export const BROWSE_SEGMENTS = LISTING_SEGMENTS.filter((segment) => segment.browse);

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
/** The cities a listing can be in, in the order the City filter shows them. */
export const LISTING_CITIES = ["Noida", "Greater Noida", "Yamuna Expressway", "Dadri", "Ghaziabad", "Faridabad"];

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
  { value: "", label: "Not stated" },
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

const typeInfo = (value) => LISTING_TYPES.find((item) => item.value === value);

export const typeLabel = (value) => typeInfo(value)?.label || value;
/** Several of a type: "Office spaces", "IT / ITES spaces". */
export const typePlural = (value) => typeInfo(value)?.plural || typeLabel(value);
/** The short name of a type, as written on the filter buttons ("Office", "IT / ITES", "Plot"). */
export const typeShort = (value) => typeInfo(value)?.short || typeLabel(value);
/** The broad class (residential, commercial, industrial, others) of a category. */
export const groupOf = (type) => typeInfo(type)?.group || "others";
export const dealLabel = (value) => LISTING_DEALS.find((item) => item.value === value)?.label || value;
/** "buy" or "rent": the side of the Buy / Rent-Lease choice a deal falls on. */
export const dealMode = (deal) => (deal === "rent" ? "rent" : "buy");

export const segmentInfo = (value) => LISTING_SEGMENTS.find((item) => item.value === value) || null;
export const segmentLabel = (value) => segmentInfo(value)?.label || value;

/** Where a listing sits in the site structure. Preleased wins: it is a segment of its own. */
export function segmentOf(listing) {
  if (!listing) return "others";
  if (listing.deal === "pre-leased") return "preleased";
  return typeInfo(listing.type)?.segment || "others";
}

/** The type option a listing is filed under on its segment page; "" when it is only listed under All. */
export function segmentTypeOf(segment, listing) {
  const info = typeof segment === "string" ? segmentInfo(segment) : segment;
  if (!info || !listing) return "";
  if (info.types.includes(listing.type)) return listing.type;
  return info.types.find((option) => info.families?.[option]?.includes(listing.type)) || "";
}

/** Types an admin can choose in a segment. `current` keeps an older value selectable while editing. */
export function segmentTypes(segment, current = "") {
  const info = segmentInfo(segment);
  if (!info) return [];
  const values = [...info.types, ...info.moreTypes];
  if (current && !values.includes(current) && typeInfo(current)) values.push(current);
  return values.map(typeInfo).filter(Boolean);
}

/**
 * Address of a segment's page with the filters given: /listings/commercial?mode=rent&type=office
 * Buy is what a segment page shows by default, so only "rent" is written into the address.
 */
export function segmentPath(segment, { mode, type, city, location, page } = {}) {
  const query = new URLSearchParams();
  if (mode && mode !== "buy") query.set("mode", mode);
  if (type) query.set("type", type);
  if (city) query.set("city", city);
  if (location) query.set("location", location);
  if (page && Number(page) > 1) query.set("page", String(page));
  const text = query.toString();
  return `/listings/${segment}${text ? `?${text}` : ""}`;
}

/** The page a listing is filed under, e.g. Commercial → Buy → Office. Null outside the four segments. */
export function listingBrowsePath(listing) {
  const segment = segmentInfo(segmentOf(listing));
  if (!segment?.browse) return null;
  return segmentPath(segment.value, {
    mode: segment.deals.length > 1 ? dealMode(listing.deal) : undefined,
    type: (segment.types.length > 1 && segmentTypeOf(segment, listing)) || undefined,
  });
}

export function listingPath(listing) {
  const place = listing.area || slugify([listing.locality, listing.city].filter(Boolean).join(" ")) || "noida";
  return `/listing/${listing.id}-${listing.type}-${place}`;
}

const lowerFirst = (text) => (/^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);

/** "3 BHK flat for sale in Sector 62", used when a listing has no title of its own. */
export function listingTitle(listing, areaName) {
  if (listing.title) return listing.title;
  const where = areaName || listing.locality || listing.city;
  const kind = listing.bedrooms && ["flat", "builder-floor", "penthouse", "house-villa"].includes(listing.type)
    ? `${listing.bedrooms} BHK ${typeLabel(listing.type).split("/")[0].trim().toLowerCase()}`
    : typeLabel(listing.type);
  if (listing.deal === "pre-leased") return `Preleased ${lowerFirst(kind)} for sale in ${where}`;
  return `${kind} ${dealLabel(listing.deal).toLowerCase()} in ${where}`;
}

/** Whether a listing states an amount: an asking price, a monthly rent or a rent per sq ft. */
export function listingHasPrice(listing) {
  return listing.deal === "rent" ? Boolean(listing.rentMonthly || listing.rentPerSqft) : Boolean(listing.price);
}

/** "₹25 / sq ft / month": how industrial and warehouse space is usually quoted. */
export function rentRateLabel(rate) {
  const value = Number(rate);
  return Number.isFinite(value) && value > 0 ? `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })} / sq ft / month` : "";
}

export function listingPrice(listing) {
  if (listing.deal === "rent") {
    if (listing.rentMonthly) return `${formatInr(listing.rentMonthly)} / month`;
    return rentRateLabel(listing.rentPerSqft) || "Rent on request";
  }
  return listing.price ? formatInr(listing.price) : "Price on request";
}

/**
 * "Sector 132, Noida": locality, area page name and city, without naming the same place twice.
 * A name that only repeats one already given ("Phase 2" then "Noida Phase 2") is left out.
 */
export function listingLocation(listing, areaName = "") {
  const words = (text) => ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
  const parts = [];
  for (const part of [listing.locality, areaName, listing.city]) {
    const text = String(part || "").trim();
    if (text && !parts.some((other) => words(other).includes(words(text)) || words(text).includes(words(other)))) parts.push(text);
  }
  return parts.join(", ");
}

/** The one size shown on cards, in the unit it was recorded in: built-up area, else plot area. */
export function listingSize(listing) {
  const unit = (value) => AREA_UNITS.find((item) => item.value === value)?.label || "sq m";
  if (listing.coveredArea) return `${formatNumber(listing.coveredArea)} ${unit(listing.coveredAreaUnit)}`;
  if (listing.plotArea) return `${formatNumber(listing.plotArea)} ${unit(listing.plotAreaUnit)}`;
  return "";
}

/** Price (or monthly rent) per square metre of covered area, falling back to plot area. */
export function listingRatePerSqm(listing) {
  const area = listing.coveredAreaSqm || listing.plotAreaSqm;
  const amount = listing.deal === "rent" ? listing.rentMonthly : listing.price;
  if (area && amount) return amount / area;
  // A rent quoted per sq ft is already a rate: only the unit changes.
  if (listing.deal === "rent" && listing.rentPerSqft) return listing.rentPerSqft / AREA_UNITS.find((item) => item.value === "sqft").sqm;
  return null;
}

/** A preleased property's yearly rent as a share of its asking price, in percent. */
export function listingYield(listing) {
  if (listing.deal !== "pre-leased" || !listing.price || !listing.tenantRentMonthly) return null;
  return Math.round(((listing.tenantRentMonthly * 12) / listing.price) * 1000) / 10;
}

/**
 * Whether a page may say its listings were inspected in person: it has at least one listing,
 * and each carries the date of our visit. A single listing without that date withdraws the promise.
 */
export function listingsAllVerified(listings) {
  return listings.length > 0 && listings.every((listing) => listing.dateVerified);
}

export function isClosedPastGrace(listing, now = Date.now()) {
  if (listing.status === "live" || listing.status === "draft" || !listing.statusChangedAt) return false;
  const changed = new Date(listing.statusChangedAt).getTime();
  return now - changed > CLOSED_LISTING_GRACE_DAYS * 24 * 60 * 60 * 1000;
}

/** The hub page a listing type belongs to (for "more like this" links). */
const COMMERCIAL_HUB = { name: "Commercial property", path: "/commercial-property" };
const FACTORY_HUB = { name: "Factories", path: "/factories" };
const WAREHOUSE_HUB = { name: "Warehouses", path: "/warehouses" };
const PLOT_HUB = { name: "Plots", path: "/plots" };
const HOME_HUB = { name: "Homes", path: "/homes" };
const TYPE_HUBS = {
  factory: FACTORY_HUB,
  shed: FACTORY_HUB,
  "office-building": FACTORY_HUB,
  "industrial-building": FACTORY_HUB,
  warehouse: WAREHOUSE_HUB,
  "cold-storage": WAREHOUSE_HUB,
  plot: PLOT_HUB,
  "farm-house": PLOT_HUB,
  "agricultural-land": PLOT_HUB,
  "commercial-plot": PLOT_HUB,
  "industrial-plot": PLOT_HUB,
  flat: HOME_HUB,
  "builder-floor": HOME_HUB,
  penthouse: HOME_HUB,
  studio: HOME_HUB,
  "house-villa": HOME_HUB,
};

export function listingHub(type) {
  return TYPE_HUBS[type] || COMMERCIAL_HUB;
}

/** The section a listing's page sits under: its segment page, else the hub for its type. */
export function listingSection(listing) {
  const segment = segmentInfo(segmentOf(listing));
  if (segment?.browse) return { name: segment.label, path: segmentPath(segment.value) };
  return listingHub(listing.type);
}

/** Where a closed listing redirects once its grace period ends: its area page, else its section. */
export function closedListingTarget(listing) {
  return listing.area ? `/areas/${listing.area}` : listingSection(listing).path;
}
