// The Bainama site plan, evaluated against live data.
// "Gates, not dates": a page is indexable only when its gate is met; until then it
// renders (so the team can review it) but carries `noindex` and stays out of the sitemap.
import { AREAS } from "@/data/content/areas";
import { GUIDES } from "@/data/content/guides";
import { ALL_HUB_PAGES } from "@/data/content/hubs";
import { UPCOMING_STATUSES } from "@/lib/catalog";
import { BROWSE_SEGMENTS, segmentOf, segmentPath } from "@/lib/listing-schema";

/** Projects named in the plan that get a page only if Bainama sells them. */
export const PLAN_PROJECTS = [
  { name: "ACE Divino", slug: "ace-divino", keyword: "ace divino", volume: 6700, kd: 0, when: "Launch" },
  { name: "Godrej Woods", slug: "godrej-woods", keyword: "godrej woods noida", volume: 3500, kd: 0, when: "Launch" },
  { name: "Eldeco Live by the Greens", slug: "eldeco-live-by-the-greens", keyword: "eldeco live by the greens", volume: 3400, kd: 0, when: "Launch" },
  { name: "Tata Eureka Park", slug: "tata-eureka-park", keyword: "tata eureka park", volume: 3300, kd: 0, when: "Launch" },
  { name: "Trump Tower Noida", slug: "trump-tower-noida", keyword: "trump tower noida", volume: 2300, kd: 2, when: "Days 1-30" },
  { name: "ATS Knightsbridge", slug: "ats-knightsbridge", keyword: "ats knightsbridge", volume: 1800, kd: 1, when: "Days 1-30" },
  { name: "CRC Joyous", slug: "crc-joyous", keyword: "crc joyous", volume: 1800, kd: 1, when: "Days 1-30" },
  { name: "Bhutani Cyberthum (commercial)", slug: "bhutani-cyberthum", keyword: "bhutani cyberthum", volume: 1600, kd: 0, when: "Days 1-30" },
  { name: "M3M The Cullinan", slug: "m3m-the-cullinan", keyword: "m3m the cullinan", volume: 1000, kd: 0, when: "Days 31-60" },
  { name: "Godrej Tropical Isle", slug: "godrej-tropical-isle", keyword: "godrej tropical isle", volume: 800, kd: 0, when: "Days 31-60" },
  { name: "Godrej Riverine", slug: "godrej-riverine", keyword: "godrej riverine", volume: 800, kd: 0, when: "Days 31-60" },
];

/** What a hub/spoke page lists, given its `source` definition. */
export function itemsForSource(source, { projects = [], listings = [] }) {
  if (!source) return { projects: [], listings: [] };
  if (source.kind === "projects") {
    return {
      projects: projects.filter(
        (project) =>
          (!source.cities || source.cities.includes(project.city)) &&
          (!source.typology || project.typology?.includes(source.typology)) &&
          (!source.statuses || source.statuses.includes(project.status)) &&
          project.category !== "Holiday Home",
      ),
      listings: [],
    };
  }
  return {
    listings: listings.filter(
      (listing) =>
        listing.status === "live" &&
        (!source.types || source.types.includes(listing.type)) &&
        (!source.deals || source.deals.includes(listing.deal)) &&
        (!source.cities || source.cities.includes(listing.city)) &&
        (!source.maxCoveredAreaSqm || (listing.coveredAreaSqm || 0) <= source.maxCoveredAreaSqm),
    ),
    projects: source.projectTypes
      ? projects.filter(
          (project) => source.projectTypes.includes(project.propertyType) && (!source.cities || source.cities.includes(project.city)),
        )
      : [],
  };
}

export function areaItems(slug, { projects = [], listings = [] }) {
  return {
    projects: projects.filter((project) => project.area === slug),
    listings: listings.filter((listing) => listing.status === "live" && listing.area === slug),
  };
}

const count = (items) => items.projects.length + items.listings.length;

/** Evaluate one gate. Returns { met, note }. */
export function evaluateGate(gate, items) {
  if (!gate) return { met: true, note: "No gate" };
  const total = count(items);
  if (gate === "listings3") return { met: total >= 3, note: `${total} of 3 live listings/projects` };
  if (gate === "plots") return { met: total >= 1, note: total ? `${total} plot listings` : "Confirm Bainama sells plots: add a plot listing" };
  if (gate === "listed") return { met: total >= 1, note: total ? `${total} live listings` : "Add a live listing here in Admin → Listings" };
  return { met: true, note: "" };
}

/** Every page in the plan with its live status, for the admin "Site plan" view. */
export function buildSitePlan({ projects, listings }) {
  const data = { projects, listings };
  const rows = [
    { group: "Home", name: "Home", path: "/", keyword: "property in noida", volume: 1100, kd: 11, when: "Launch", gate: "", status: { met: true, note: "Live" } },
  ];

  for (const page of ALL_HUB_PAGES) {
    const items = itemsForSource(page.source, data);
    rows.push({
      group: page.isPillar ? `${page.name} (pillar)` : page.hubName,
      name: page.isPillar ? page.title : page.name,
      path: page.path,
      keyword: page.keyword,
      volume: page.volume,
      kd: page.kd,
      when: page.when,
      gate: page.gate || "",
      items: count(items),
      status: evaluateGate(page.gate, items),
    });
  }

  // The listing structure: City / Location, then one page per segment (Buy or Rent / Lease, and type, are choices on it).
  const live = listings.filter((listing) => listing.status === "live");
  const browsable = live.filter((listing) => BROWSE_SEGMENTS.some((segment) => segment.value === segmentOf(listing)));
  const structure = [
    { name: "All listings, by city and location", path: "/listings", items: { projects: [], listings: browsable } },
    ...BROWSE_SEGMENTS.map((segment) => ({
      name: segment.label,
      path: segmentPath(segment.value),
      items: { projects: [], listings: live.filter((listing) => segmentOf(listing) === segment.value) },
    })),
  ];
  for (const page of structure) {
    rows.push({ group: "Listings (structure)", name: page.name, path: page.path, keyword: "", volume: null, kd: null, when: "Launch", gate: "listed", items: count(page.items), status: evaluateGate("listed", page.items) });
  }

  const upcoming = projects.filter((project) => UPCOMING_STATUSES.includes(project.status));
  rows.push(
    { group: "Projects (pillar)", name: "New projects in Noida", path: "/projects", keyword: "new projects in noida", volume: 400, kd: 1, when: "Launch", gate: "", items: projects.length, status: { met: true, note: "Live" } },
    { group: "Projects", name: "Upcoming projects tracker", path: "/projects/upcoming", keyword: "upcoming projects in noida", volume: 350, kd: 0, when: "Launch", gate: "", items: upcoming.length, status: { met: true, note: "Live" } },
  );
  const godrej = projects.filter((project) => project.developer?.slug === "godrej");
  rows.push({
    group: "Projects",
    name: "Godrej projects",
    path: "/developers/godrej",
    keyword: "godrej new launch noida",
    volume: 30,
    kd: null,
    when: "Days 1-30",
    gate: "sells",
    items: godrej.length,
    status: { met: godrej.length > 0, note: godrej.length ? `${godrej.length} Godrej projects` : "Only if Bainama sells Godrej" },
  });
  for (const planned of PLAN_PROJECTS) {
    const sold = projects.some((project) => project.slug === planned.slug);
    rows.push({
      group: "Projects",
      name: planned.name,
      path: `/projects/${planned.slug}`,
      keyword: planned.keyword,
      volume: planned.volume,
      kd: planned.kd,
      when: planned.when,
      gate: "sells",
      items: sold ? 1 : 0,
      status: { met: sold, note: sold ? "In catalogue" : "Only if Bainama sells it: add it in Admin → Projects with this URL slug" },
    });
  }

  rows.push({ group: "Areas (pillar)", name: "Noida and Greater Noida areas", path: "/areas", keyword: "property in greater noida", volume: 300, kd: 0, when: "Days 1-30", gate: "", status: { met: true, note: "Live" } });
  for (const area of AREAS) {
    const items = areaItems(area.slug, data);
    rows.push({
      group: "Areas",
      name: area.name,
      path: `/areas/${area.slug}`,
      keyword: area.keyword,
      volume: area.volume,
      kd: 0,
      when: area.when,
      gate: "listings3",
      items: count(items),
      status: evaluateGate("listings3", items),
    });
  }

  rows.push({ group: "Guides (pillar)", name: "Property guides", path: "/guides", keyword: "real estate noida", volume: 600, kd: 17, when: "Days 31-60", gate: "", status: { met: true, note: "Live" } });
  for (const guide of GUIDES) {
    rows.push({ group: "Guides", name: guide.title, path: `/guides/${guide.slug}`, keyword: guide.keyword, volume: guide.volume, kd: guide.kd, when: guide.when, gate: "", status: { met: true, note: "Live" } });
  }

  for (const [name, path] of [["About", "/about"], ["How we verify", "/how-we-verify"], ["Contact", "/contact"], ["List your property", "/list-your-property"]]) {
    rows.push({ group: "Trust pages", name, path, keyword: "", volume: null, kd: null, when: "Launch", gate: "", status: { met: true, note: "Live" } });
  }
  return rows;
}

/** Robots metadata for a page whose gate is not met yet. */
export function robotsFor(met) {
  return met ? undefined : { index: false, follow: true };
}
