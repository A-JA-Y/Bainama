import "server-only";
import { cache } from "react";
import { AREAS, getArea } from "@/data/content/areas";
import { CITIES, projectPath } from "@/lib/catalog";
import { formatInr } from "@/lib/format";
import { listingCoords, projectCoords } from "@/lib/geo";
import { dealLabel, listingLocation, listingPath, listingPrice, listingTitle, typeLabel } from "@/lib/listing-schema";
import { getLiveListings } from "@/lib/listings";
import { getProjects } from "@/lib/projects";
import { norm } from "@/lib/search";

/**
 * The catalogue as search items: one flat, browser-safe shape for projects and
 * commercial listings, so the search page can filter, rank and map them together.
 */

const PROJECT_KINDS = {
  Apartments: ["home", "apartment"],
  Condominiums: ["home", "apartment"],
  Penthouses: ["home", "apartment"],
  Township: ["home", "apartment"],
  Villas: ["home", "villa"],
  "Row Villas": ["home", "villa"],
  "Villa Stay": ["home", "villa"],
  Plots: ["plot"],
  "Office Space": ["office"],
  "Retail Shops": ["shop"],
};
const LISTING_KINDS = {
  factory: ["factory"],
  shed: ["factory"],
  "industrial-building": ["factory"],
  "office-building": ["office"],
  warehouse: ["warehouse"],
  plot: ["plot"],
  "industrial-plot": ["plot"],
  office: ["office"],
  coworking: ["office"],
  shop: ["shop"],
  showroom: ["shop"],
  retail: ["shop"],
  "commercial-building": ["office", "shop"],
  flat: ["home", "apartment"],
  "builder-floor": ["home", "apartment"],
  penthouse: ["home", "apartment"],
  studio: ["home", "apartment"],
  "house-villa": ["home", "villa"],
  "farm-house": ["home", "villa"],
  "it-ites": ["office"],
  hospital: ["office"],
  institutional: ["office"],
  "commercial-plot": ["plot"],
  "agricultural-land": ["plot"],
  "cold-storage": ["warehouse"],
};
const LISTING_DEALS = { sale: ["buy"], rent: ["rent"], "pre-leased": ["preleased", "buy"] };

const shortPrice = (amount) => formatInr(amount).replace(" Lakh", " L");
const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Largest unit size in a free-text area such as "1,873 – 2,520 sq ft RERA carpet", in sq m. */
function largestAreaSqm(text) {
  const value = String(text || "").replace(/(\d),(?=\d)/g, "$1");
  const numbers = (value.match(/\d+(?:\.\d+)?/g) || []).map(Number).filter((number) => number >= 100);
  if (!numbers.length) return null;
  const metric = /sq\.?\s*m\b|sqm|m²/i.test(value) && !/sq\.?\s*f|sqft/i.test(value);
  return Math.round(Math.max(...numbers) * (metric ? 1 : 0.092903));
}

function projectItem(project) {
  const kinds = new Set(PROJECT_KINDS[project.propertyType] || ["home"]);
  if (project.typology?.some((item) => /villa/i.test(item))) kinds.add("villa");
  if (project.category === "Plots") kinds.add("plot");
  const area = getArea(project.area);
  const point = projectCoords(project);
  const bhk = [...new Set((project.typology || []).map((item) => item.match(/(\d+)(?:\.\d+)?\s*BHK/i)?.[1]).filter(Boolean).map(Number))];
  const place = project.locality?.split(",")[0].trim() || area?.name || project.city;
  const price = project.price || {};
  return {
    id: `p:${project.slug}`,
    type: "project",
    slug: project.slug,
    href: projectPath(project),
    title: project.name,
    image: project.images?.hero || "",
    badge: project.status || "",
    featured: Boolean(project.featured),
    priceLabel: price.display || "Price on request",
    priceShort: price.from ? `From ${shortPrice(price.from)}` : "",
    pin: price.from ? shortPrice(price.from) : clip(project.name, 18),
    inr: price.from || null,
    inrMax: price.to || null,
    deals: project.category === "Holiday Home" ? ["rent"] : ["buy"],
    kinds: [...kinds],
    kindLabel: project.propertyType || project.category || "Project",
    city: project.city || "",
    where: [project.locality, project.city].filter(Boolean).join(", "),
    detail: [project.typology?.slice(0, 4).join(", "), project.propertyType].filter(Boolean).join(" · "),
    place: norm([project.locality, project.address, area?.name, project.city].filter(Boolean).join(" ")),
    placeLabel: place,
    bhk,
    status: project.status || "",
    developer: project.developer?.name || "",
    developerSlug: project.developer?.slug || "",
    sizeSqm: largestAreaSqm(project.carpetArea),
    lat: point?.lat ?? null,
    lng: point?.lng ?? null,
  };
}

function projectText(project) {
  return norm(
    [
      project.name,
      project.developer?.name,
      project.category,
      project.propertyType,
      project.typology?.join(" "),
      project.status,
      project.locality,
      project.address,
      project.city,
      project.state,
      project.summary,
      project.description?.join(" "),
      project.highlights?.map((item) => `${item.title} ${item.text}`).join(" "),
      project.amenities?.join(" "),
      project.nearby?.map((item) => item.place).join(" "),
      project.specifications?.map((item) => `${item.title} ${item.text}`).join(" "),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

function listingItem(listing) {
  const area = getArea(listing.area);
  const point = listingCoords(listing);
  const amount = listing.deal === "rent" ? listing.rentMonthly : listing.price;
  const size = listing.coveredAreaSqm || listing.plotAreaSqm || null;
  const place = area?.name || listing.locality || listing.city;
  return {
    id: `l:${listing.id}`,
    type: "listing",
    slug: "",
    href: listingPath(listing),
    title: listingTitle(listing, area?.name),
    image: listing.photos?.[0]?.src || "",
    badge: dealLabel(listing.deal),
    featured: false,
    priceLabel: listingPrice(listing),
    priceShort: amount ? `${shortPrice(amount)}${listing.deal === "rent" ? " a month" : ""}` : "",
    pin: amount ? shortPrice(amount) : typeLabel(listing.type),
    inr: amount || null,
    inrMax: null,
    deals: LISTING_DEALS[listing.deal] || ["buy"],
    kinds: LISTING_KINDS[listing.type] || [],
    kindLabel: typeLabel(listing.type),
    city: listing.city || "",
    where: listingLocation(listing, area?.name),
    detail: [typeLabel(listing.type), size ? `${size.toLocaleString("en-IN")} sq m` : ""].filter(Boolean).join(" · "),
    // Not listing.address: that field is for the team, and everything in this object is sent to the browser.
    place: norm([listing.locality, area?.name, listing.city].filter(Boolean).join(" ")),
    placeLabel: place,
    bhk: typeof listing.bedrooms === "number" && listing.bedrooms > 0 ? [listing.bedrooms] : [],
    status: "",
    developer: "",
    developerSlug: "",
    sizeSqm: size,
    lat: point?.lat ?? null,
    lng: point?.lng ?? null,
  };
}

function listingText(listing) {
  const area = getArea(listing.area);
  return norm(
    [listingTitle(listing, area?.name), typeLabel(listing.type), dealLabel(listing.deal), listing.locality, area?.name, listing.city, listing.authority, listing.loadingDock, listing.configuration, listing.landmark, ...(listing.amenities || []), ...(listing.tags || []), listing.description]
      .filter(Boolean)
      .join(" "),
  );
}

/** Names a visitor can type for where, who and which city, taken from what is live. */
function buildVocab(projects, items) {
  const cityOrder = CITIES.map((city) => city.name);
  const cities = [...new Set(items.map((item) => item.city).filter(Boolean))].sort(
    (a, b) => (cityOrder.indexOf(a) + 1 || 99) - (cityOrder.indexOf(b) + 1 || 99) || a.localeCompare(b),
  );
  const developers = [...new Map(projects.filter((project) => project.developer?.slug).map((project) => [project.developer.slug, { slug: project.developer.slug, name: project.developer.name }])).values()].sort(
    (a, b) => a.name.localeCompare(b.name),
  );
  const places = new Set(AREAS.map((area) => area.name));
  projects.forEach((project) =>
    String(project.locality || "")
      .split(",")
      .map((part) => part.replace(/\(.*?\)/g, "").trim())
      .filter((part) => part.length >= 4 && !/^sector\s*\d/i.test(part))
      .forEach((part) => places.add(part)),
  );
  cities.forEach((city) => places.delete(city));
  return { cities, developers, places: [...places].sort((a, b) => a.localeCompare(b)) };
}

export const getSearchIndex = cache(async () => {
  const [projects, listings] = await Promise.all([getProjects(), getLiveListings()]);
  const items = [...projects.map(projectItem), ...listings.map(listingItem)];
  const texts = new Map([...projects.map((project) => [`p:${project.slug}`, projectText(project)]), ...listings.map((listing) => [`l:${listing.id}`, listingText(listing)])]);
  return { items, texts, vocab: buildVocab(projects, items) };
});

const variants = (keyword) => [...new Set([keyword, keyword.replace(/ies$/, "y"), keyword.replace(/s$/, "")])].filter((item) => item.length >= 3);
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Which keywords occur in which item's text, as whole words (plurals included): { [itemId]: [keyword] }. */
export function keywordHits(index, keywords = []) {
  const hits = {};
  if (!keywords.length) return hits;
  const patterns = keywords.map((keyword) => [keyword, new RegExp(`(^| )(${variants(keyword).map(escapeRegExp).join("|")})(s|es)?( |$)`)]);
  for (const [id, text] of index.texts) {
    const found = patterns.filter(([, pattern]) => pattern.test(text)).map(([keyword]) => keyword);
    if (found.length) hits[id] = found;
  }
  return hits;
}

/** Pins for a map of the given projects and listings (used outside the search page). */
export function mapPins({ projects = [], listings = [] }) {
  return [...projects.map(projectItem), ...listings.map(listingItem)]
    .filter((item) => item.lat !== null)
    .map(({ id, href, title, pin, priceLabel, where, placeLabel, city, lat, lng }) => ({ id, href, title, pin, priceLabel, where, placeLabel, city, lat, lng }));
}
