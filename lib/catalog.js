// Shared vocabularies and pure helpers for projects. Safe to import anywhere.
import { slugify } from "@/lib/format";

export const PROJECT_CATEGORIES = ["Residential", "Commercial", "Plots", "Holiday Home"];
export const PROPERTY_TYPES = [
  "Apartments",
  "Condominiums",
  "Villas",
  "Row Villas",
  "Penthouses",
  "Builder Floors",
  "Plots",
  "Township",
  "Office Space",
  "Retail Shops",
  "Villa Stay",
];
export const PROJECT_STATUSES = [
  "Pre-Launch",
  "EOI Open",
  "New Launch",
  "Under Construction",
  "Ready to Move",
  "Open for Stays",
  "Sold Out",
];
/** Statuses that count as "upcoming" for the /projects/upcoming tracker. */
export const UPCOMING_STATUSES = ["Pre-Launch", "EOI Open", "New Launch"];

/** Cities in the order we present them: Noida region first (that is where Bainama works on the ground). */
export const CITIES = [
  { name: "Noida", slug: "noida", ncr: true },
  { name: "Greater Noida", slug: "greater-noida", ncr: true },
  { name: "Greater Noida West", slug: "greater-noida-west", ncr: true },
  { name: "Yamuna Expressway", slug: "yamuna-expressway", ncr: true },
  { name: "Ghaziabad", slug: "ghaziabad", ncr: true },
  { name: "Gurugram", slug: "gurugram", ncr: true },
  { name: "Delhi", slug: "delhi", ncr: true },
  { name: "Mumbai", slug: "mumbai" },
  { name: "Navi Mumbai", slug: "navi-mumbai" },
  { name: "Pune", slug: "pune" },
  { name: "Bengaluru", slug: "bengaluru" },
  { name: "Hyderabad", slug: "hyderabad" },
  { name: "Kolkata", slug: "kolkata" },
  { name: "Shimla", slug: "shimla" },
  { name: "Dehradun", slug: "dehradun" },
];

export const NCR_CITY_NAMES = CITIES.filter((city) => city.ncr).map((city) => city.name);

export function cityBySlug(slug) {
  return CITIES.find((city) => city.slug === slug) || null;
}

export function citySlug(name) {
  return CITIES.find((city) => city.name === name)?.slug || slugify(name);
}

export function isNcr(project) {
  return NCR_CITY_NAMES.includes(project.city);
}

export function bhkOptions(projects) {
  const all = new Set();
  projects.forEach((project) => project.typology?.forEach((item) => all.add(item)));
  return [...all].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b));
}

/** Filters used by hub pages (all values come from URL search params). */
export function filterProjects(projects, { city, type, bhk, status, developer, q } = {}) {
  const query = (q || "").trim().toLowerCase();
  return projects.filter((project) => {
    if (city && citySlug(project.city) !== city) return false;
    if (type && slugify(project.propertyType) !== type && slugify(project.category) !== type) return false;
    if (bhk && !project.typology?.some((item) => slugify(item) === bhk)) return false;
    if (status && slugify(project.status) !== status) return false;
    if (developer && project.developer?.slug !== developer) return false;
    if (query) {
      const haystack = [project.name, project.city, project.locality, project.address, project.developer?.name]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

/** Sort: featured first, then Noida region, then by name. */
export function sortProjects(projects) {
  return [...projects].sort(
    (a, b) =>
      Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
      Number(isNcr(b)) - Number(isNcr(a)) ||
      a.name.localeCompare(b.name),
  );
}

export function developersFrom(projects) {
  const map = new Map();
  projects.forEach((project) => {
    const developer = project.developer;
    if (!developer?.slug) return;
    const entry = map.get(developer.slug) || { ...developer, projects: [], cities: new Set() };
    if (!entry.about && developer.about) entry.about = developer.about;
    if (!entry.logo && developer.logo) entry.logo = developer.logo;
    entry.projects.push(project);
    entry.cities.add(project.city);
    map.set(developer.slug, entry);
  });
  return [...map.values()]
    .map((entry) => ({ ...entry, cities: [...entry.cities] }))
    .sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name));
}

export function projectPath(project) {
  return `/projects/${project.slug}`;
}

export function primaryWebsite(project) {
  return project.websites?.[0] || "";
}
