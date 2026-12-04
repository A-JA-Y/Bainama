import "server-only";
import { cache } from "react";
import seedProjects from "@/data/seed/projects.json";
import { AREA_SLUGS } from "@/data/content/areas";
import { PROJECT_CATEGORIES, PROJECT_STATUSES, PROPERTY_TYPES, sortProjects } from "@/lib/catalog";
import { slugify, tidyPrice } from "@/lib/format";
import { readCollection, updateCollection } from "@/lib/store";
import { bool, imageRef, isoDate, list, num, oneOf, str, text, today, webUrl } from "@/lib/validation";

export const getAllProjects = cache(async () => sortProjects(await readCollection("projects", seedProjects)));

/** Projects visible on the public site. */
export const getProjects = cache(async () => shareDeveloperLogos((await getAllProjects()).filter((project) => project.published !== false)));

/** A developer's logo, once any of its projects has one, shows on all of them. */
function shareDeveloperLogos(projects) {
  const logos = new Map();
  for (const project of projects) {
    if (project.developer?.logo && !logos.has(project.developer.slug)) logos.set(project.developer.slug, project.developer.logo);
  }
  return projects.map((project) =>
    project.developer?.logo || !logos.has(project.developer?.slug) ? project : { ...project, developer: { ...project.developer, logo: logos.get(project.developer.slug) } },
  );
}

export async function getProject(slug, { includeHidden = false } = {}) {
  const projects = includeHidden ? await getAllProjects() : await getProjects();
  return projects.find((project) => project.slug === slug) || null;
}

const RESERVED_SLUGS = new Set(["upcoming", "new", "page"]);

function pair(item, a, b, maxA = 120, maxB = 400) {
  if (!item || typeof item !== "object") return null;
  const first = str(item[a], maxA);
  const second = str(item[b], maxB);
  return first || second ? { [a]: first, [b]: second } : null;
}

/**
 * Validate and normalise a project coming from the admin editor (or the seed).
 * Returns `{ project }` or `{ error }`.
 */
export function normalizeProject(input, existing = null) {
  if (!input || typeof input !== "object") return { error: "Invalid project data." };
  const name = str(input.name, 120);
  if (!name) return { error: "Project name is required." };

  const slug = existing?.slug || slugify(input.slug || name);
  if (!slug || RESERVED_SLUGS.has(slug)) return { error: "Choose a different project name or URL slug." };

  const developerName = str(input.developer?.name, 120);
  const images = input.images || {};
  const hero = imageRef(images.hero);
  if (!hero) return { error: "Add a main (hero) image for the project." };

  const project = {
    slug,
    name,
    published: input.published === undefined ? true : bool(input.published),
    featured: bool(input.featured),
    websites: list(input.websites, (item) => webUrl(item), 5),
    developer: {
      name: developerName,
      slug: slugify(input.developer?.slug || developerName),
      about: text(input.developer?.about, 1500),
      logo: imageRef(input.developer?.logo),
      stats: list(input.developer?.stats, (item) => pair(item, "value", "label", 20, 60), 4),
    },
    category: oneOf(input.category, PROJECT_CATEGORIES),
    propertyType: oneOf(input.propertyType, PROPERTY_TYPES),
    typology: list(input.typology, (item) => str(item, 30), 12),
    status: oneOf(input.status, ["", ...PROJECT_STATUSES], ""),
    possession: str(input.possession, 60),
    address: str(input.address, 240),
    locality: str(input.locality, 80),
    city: str(input.city, 60),
    state: str(input.state, 60),
    area: AREA_SLUGS.includes(input.area) ? input.area : "",
    price: {
      display: tidyPrice(str(input.price?.display, 60)) || "Price on request",
      from: num(input.price?.from),
      to: num(input.price?.to),
      perSqft: str(input.price?.perSqft, 140),
      note: str(input.price?.note, 320),
      asOf: isoDate(input.price?.asOf) || today(),
    },
    carpetArea: str(input.carpetArea, 200),
    landArea: str(input.landArea, 120),
    towers: str(input.towers, 120),
    units: str(input.units, 120),
    floors: str(input.floors, 120),
    rera: list(input.rera, (item) => pair(item, "number", "authority", 60, 60), 6),
    reraNote: str(input.reraNote, 400),
    summary: str(input.summary, 600),
    description: list(input.description, (item) => text(item, 2000), 12),
    highlights: list(input.highlights, (item) => pair(item, "title", "text", 80, 300), 8),
    amenities: [...new Set(list(input.amenities, (item) => str(item, 60), 60))],
    configurations: list(
      input.configurations,
      (item) =>
        item && (str(item.type) || str(item.size))
          ? { type: str(item.type, 60), size: str(item.size, 80), price: tidyPrice(str(item.price, 60)) }
          : null,
      30,
    ),
    paymentPlan: text(input.paymentPlan, 600),
    specifications: list(input.specifications, (item) => pair(item, "title", "text", 60, 300), 20),
    nearby: list(input.nearby, (item) => pair(item, "place", "distance", 160, 80), 20),
    faqs: list(input.faqs, (item) => pair(item, "q", "a", 200, 1200), 30),
    mapQuery: str(input.mapQuery, 200),
    brochureUrl: imageRef(input.brochureUrl), // uploaded PDF (/media/...) or a web link
    visitedOn: isoDate(input.visitedOn),
    images: {
      hero,
      heroCaption: str(images.heroCaption, 120),
      gallery: list(images.gallery, (item) => {
        const src = imageRef(typeof item === "string" ? item : item?.src);
        return src ? { src, alt: str(item?.alt, 160) } : null;
      }, 24),
      floorPlans: list(images.floorPlans, (item) => {
        const src = imageRef(item?.src);
        return src ? { src, label: str(item?.label, 140) || "Floor plan" } : null;
      }, 20),
      masterPlan: imageRef(images.masterPlan),
      locationMap: imageRef(images.locationMap),
    },
    createdAt: existing?.createdAt || input.createdAt || new Date().toISOString(),
  };

  // A per-sq-ft line that only repeats the headline price adds nothing.
  if (project.price.perSqft.toLowerCase() === project.price.display.toLowerCase()) project.price.perSqft = "";

  // Only move the "last updated" date when the facts actually changed.
  const comparable = (value) => JSON.stringify({ ...value, updatedAt: undefined, createdAt: undefined });
  project.updatedAt =
    existing && comparable(existing) === comparable(project)
      ? existing.updatedAt
      : input.updatedAt && !existing
        ? input.updatedAt
        : new Date().toISOString();

  return { project };
}

export async function createProject(input) {
  const { project, error } = normalizeProject(input);
  if (error) return { error };
  return updateCollection("projects", seedProjects, (projects) => {
    if (projects.some((item) => item.slug === project.slug)) {
      return { value: projects, result: { error: `A project with the URL /projects/${project.slug} already exists.` } };
    }
    return { value: [project, ...projects], result: { project } };
  });
}

export async function updateProject(slug, input) {
  return updateCollection("projects", seedProjects, (projects) => {
    const index = projects.findIndex((item) => item.slug === slug);
    if (index === -1) return { value: projects, result: { error: "Project not found.", status: 404 } };
    const { project, error } = normalizeProject(input, projects[index]);
    if (error) return { value: projects, result: { error } };
    const next = [...projects];
    next[index] = project;
    return { value: next, result: { project } };
  });
}

export async function deleteProject(slug) {
  return updateCollection("projects", seedProjects, (projects) => {
    const next = projects.filter((item) => item.slug !== slug);
    if (next.length === projects.length) return { value: projects, result: { error: "Project not found.", status: 404 } };
    return { value: next, result: { ok: true } };
  });
}
