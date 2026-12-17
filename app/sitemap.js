import { AREAS } from "@/data/content/areas";
import { GUIDES } from "@/data/content/guides";
import { ALL_HUB_PAGES } from "@/data/content/hubs";
import { developersFrom } from "@/lib/catalog";
import { browseIndex } from "@/lib/listing-browse";
import { listingPath } from "@/lib/listing-schema";
import { getLiveListings } from "@/lib/listings";
import { getProjects } from "@/lib/projects";
import { absoluteUrl } from "@/lib/seo";
import { areaItems, evaluateGate, itemsForSource } from "@/lib/site-plan";

export const revalidate = 600;

/** Latest real change among items (ISO strings), or undefined: never a made-up date. */
function latest(...values) {
  const dates = values.flat().filter(Boolean).sort();
  return dates.length ? new Date(dates[dates.length - 1]) : undefined;
}

const changed = (items) => [...items.projects.map((item) => item.updatedAt), ...items.listings.map((item) => item.updatedAt)];

export default async function sitemap() {
  const [projects, listings] = await Promise.all([getProjects(), getLiveListings()]);
  const data = { projects, listings };
  const entries = [];
  const add = (path, lastModified) => entries.push({ url: absoluteUrl(path), ...(lastModified ? { lastModified } : {}) });

  add("/", latest(projects.map((project) => project.updatedAt), listings.map((listing) => listing.updatedAt)));
  add("/projects", latest(projects.map((project) => project.updatedAt)));
  add("/projects/upcoming", latest(projects.map((project) => project.updatedAt)));
  projects.forEach((project) => add(`/projects/${project.slug}`, latest(project.updatedAt)));
  add("/developers", latest(projects.map((project) => project.updatedAt)));
  developersFrom(projects).forEach((developer) => add(`/developers/${developer.slug}`, latest(developer.projects.map((project) => project.updatedAt))));

  // Hub and spoke pages appear only once their gate is met.
  for (const page of ALL_HUB_PAGES) {
    const items = itemsForSource(page.source, data);
    if (evaluateGate(page.gate, items).met) add(page.path, latest(changed(items)));
  }

  add("/areas");
  for (const area of AREAS) {
    const items = areaItems(area.slug, data);
    if (evaluateGate("listings3", items).met) add(`/areas/${area.slug}`, latest(changed(items)));
  }

  add("/guides", latest(GUIDES.map((guide) => guide.updated)));
  GUIDES.forEach((guide) => add(`/guides/${guide.slug}`, latest(guide.updated)));

  // The browse pages: a segment, and its Buy and Rent / Lease lists, appear once they hold a live listing.
  const browse = browseIndex(listings);
  if (browse.total) add("/listings", latest(listings.map((listing) => listing.updatedAt)));
  for (const { modes } of browse.segments) {
    modes.filter((mode) => mode.count).forEach((mode) => add(mode.href, latest(listings.map((listing) => listing.updatedAt))));
  }

  listings.forEach((listing) => add(listingPath(listing), latest(listing.updatedAt)));

  add("/map", latest(projects.map((project) => project.updatedAt), listings.map((listing) => listing.updatedAt)));

  ["/about", "/how-we-verify", "/contact", "/list-your-property", "/privacy"].forEach((path) => add(path));
  return entries;
}
