// Browsing listings by the site structure: City / Location → segment → Buy or Rent / Lease → type.
// Pure functions over the flat listing objects; the /listings pages and the home page share them.
import { getArea } from "@/data/content/areas";
import { slugify } from "@/lib/format";
import { BROWSE_SEGMENTS, DEAL_MODES, LISTING_CITIES, dealMode, segmentInfo, segmentOf, segmentPath, segmentTypeOf, typeShort } from "@/lib/listing-schema";

export const BROWSE_PAGE_SIZE = 12;

const one = (value) => String((Array.isArray(value) ? value[0] : value) || "").slice(0, 80);
const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** The place a listing is filed under: its locality, else the name of its area page. */
export function listingPlace(listing) {
  const name = listing.locality || getArea(listing.area)?.name || "";
  return name ? { key: slugify(`${name} ${listing.city}`), name, city: listing.city } : null;
}

/**
 * The listings for a "Latest listings" row. `listings` come featured first, then newest first.
 * Featured ones keep their place; the rest take turns between the segments, so a large batch
 * of one kind (thirty warehouses added in a day) does not fill the whole row.
 */
export function latestMix(listings, count = 8) {
  const picked = listings.filter((listing) => listing.featured).slice(0, count);
  const queues = new Map();
  for (const listing of listings) {
    if (listing.featured) continue;
    const key = segmentOf(listing);
    if (!queues.has(key)) queues.set(key, []);
    queues.get(key).push(listing);
  }
  while (picked.length < count && queues.size) {
    for (const [key, queue] of queues) {
      if (picked.length >= count) break;
      picked.push(queue.shift());
      if (!queue.length) queues.delete(key);
    }
  }
  return picked;
}

/** Buy, or Buy and Rent / Lease: the choices a segment offers. */
export function segmentModes(segment) {
  return DEAL_MODES.filter((mode) => segment.deals.some((deal) => dealMode(deal) === mode.value));
}

/** The type options of a segment. A segment with a single type (Warehouse) has no type choice. */
const typeOptions = (segment) => (segment.types.length > 1 ? segment.types : []);

/** City and location read from the page address, checked against the listings on offer. */
function readWhere(listings, query) {
  const city = LISTING_CITIES.find((name) => slugify(name) === one(query.city)) || "";
  const inCity = (listing) => !city || listing.city === city;
  const places = new Map();
  for (const listing of listings.filter(inCity)) {
    const place = listingPlace(listing);
    if (!place) continue;
    const entry = places.get(place.key) || { ...place, area: "" };
    if (listing.area) entry.area = listing.area;
    places.set(place.key, entry);
  }
  const location = places.get(one(query.location)) || null;
  const inPlace = (listing) => !location || listingPlace(listing)?.key === location.key;
  const sorted = [...places.values()].sort((a, b) => natural.compare(a.name, b.name) || natural.compare(a.city, b.city));
  return { city, location, inCity, inPlace, places: sorted };
}

const whereOptions = (where, pool) => ({
  cities: LISTING_CITIES.map((name) => ({ key: slugify(name), name, count: pool.filter((listing) => listing.city === name).length })),
  locations: where.places.map((place) => ({ ...place, count: pool.filter((listing) => listingPlace(listing)?.key === place.key).length })),
});

/**
 * Everything a segment page shows for the filters in its address:
 * the choices (with how many listings each leads to), and the page of results.
 */
export function browseSegment(listings, segmentValue, query = {}) {
  const segment = segmentInfo(segmentValue);
  const pool = listings.filter((listing) => listing.status === "live" && segmentOf(listing) === segment.value);
  const modes = segmentModes(segment);
  const mode = modes.some((item) => item.value === one(query.mode)) ? one(query.mode) : modes[0].value;
  const types = typeOptions(segment);
  const type = types.includes(one(query.type)) ? one(query.type) : "";
  const where = readWhere(pool, query);

  const inMode = (listing) => dealMode(listing.deal) === mode;
  const ofType = (listing) => !type || segmentTypeOf(segment, listing) === type;
  const results = pool.filter((listing) => inMode(listing) && ofType(listing) && where.inCity(listing) && where.inPlace(listing));

  const filters = { mode, type, city: where.city ? slugify(where.city) : "", location: where.location?.key || "" };
  const href = (changes = {}) => segmentPath(segment.value, { ...filters, ...changes });
  const pages = Math.max(1, Math.ceil(results.length / BROWSE_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(one(query.page), 10) || 1));
  const placed = pool.filter((listing) => where.inCity(listing) && where.inPlace(listing));

  return {
    segment,
    filters,
    city: where.city,
    location: where.location,
    href,
    // Each count is what choosing that option would show, with the other choices kept.
    modes: modes.map((item) => ({
      ...item,
      active: item.value === mode,
      count: placed.filter((listing) => dealMode(listing.deal) === item.value && ofType(listing)).length,
      href: href({ mode: item.value }),
    })),
    types: types.length
      ? [{ value: "", label: "All" }, ...types.map((value) => ({ value, label: typeShort(value) }))].map((item) => ({
          ...item,
          active: item.value === type,
          count: placed.filter((listing) => inMode(listing) && (!item.value || segmentTypeOf(segment, listing) === item.value)).length,
          href: href({ type: item.value }),
        }))
      : [],
    ...whereOptions(where, pool.filter((listing) => inMode(listing) && ofType(listing))),
    total: results.length,
    inSegment: pool.length,
    page,
    pages,
    items: results.slice((page - 1) * BROWSE_PAGE_SIZE, page * BROWSE_PAGE_SIZE),
  };
}

/** The /listings page: the whole structure for one city or location, with a count on every branch. */
export function browseIndex(listings, query = {}) {
  const pool = listings.filter((listing) => listing.status === "live" && BROWSE_SEGMENTS.some((segment) => segment.value === segmentOf(listing)));
  const where = readWhere(pool, query);
  const placed = pool.filter((listing) => where.inCity(listing) && where.inPlace(listing));
  const filters = { city: where.city ? slugify(where.city) : "", location: where.location?.key || "" };
  return {
    filters,
    city: where.city,
    location: where.location,
    ...whereOptions(where, pool),
    total: placed.length,
    latest: latestMix(placed),
    segments: BROWSE_SEGMENTS.map((segment) => {
      const mine = placed.filter((listing) => segmentOf(listing) === segment.value);
      const types = typeOptions(segment);
      return {
        segment,
        count: mine.length,
        href: segmentPath(segment.value, filters),
        modes: segmentModes(segment).map((mode) => {
          const inMode = mine.filter((listing) => dealMode(listing.deal) === mode.value);
          return {
            ...mode,
            count: inMode.length,
            href: segmentPath(segment.value, { ...filters, mode: mode.value }),
            types: types.map((value) => ({
              value,
              label: typeShort(value),
              count: inMode.filter((listing) => segmentTypeOf(segment, listing) === value).length,
              href: segmentPath(segment.value, { ...filters, mode: mode.value, type: value }),
            })),
          };
        }),
      };
    }),
  };
}
