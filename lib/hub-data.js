import "server-only";
import { AREAS, getArea } from "@/data/content/areas";
import { ALL_HUB_PAGES } from "@/data/content/hubs";
import { listingRatePerSqm } from "@/lib/listing-schema";
import { getLiveListings } from "@/lib/listings";
import { getProjects } from "@/lib/projects";
import { evaluateGate, itemsForSource } from "@/lib/site-plan";

export function hubPage(path) {
  return ALL_HUB_PAGES.find((page) => page.path === path) || null;
}

/** Everything a hub or spoke page lists, plus its gate status. */
export async function hubItems(page) {
  const [projects, listings] = await Promise.all([getProjects(), getLiveListings()]);
  const items = itemsForSource(page.source, { projects, listings });
  return { items, gate: evaluateGate(page.gate, items) };
}

/** First sentence of a paragraph, for meta descriptions. */
export function firstSentence(text = "", max = 160) {
  const sentence = text.split(/(?<=\.)\s/)[0] || text;
  return sentence.length > max ? `${sentence.slice(0, max - 1).trimEnd()}…` : sentence;
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function areaName(listing) {
  return getArea(listing.area)?.name || listing.locality || listing.city;
}

/** Typical (median) price and rent per square metre by area, from live listings. */
export function listingRatesByArea(listings) {
  const groups = new Map();
  for (const listing of listings) {
    const key = listing.area || `${listing.locality}|${listing.city}`;
    const group = groups.get(key) || { key, name: areaName(listing), slug: listing.area, sale: [], rent: [], count: 0 };
    const rate = listingRatePerSqm(listing);
    group.count += 1;
    if (rate) (listing.deal === "rent" ? group.rent : group.sale).push(rate);
    groups.set(key, group);
  }
  return [...groups.values()]
    .map((group) => ({ ...group, sale: median(group.sale), rent: median(group.rent) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Areas (from the site plan) in the given cities. */
export function areasIn(cities = []) {
  return AREAS.filter((area) => cities.includes(area.city));
}
