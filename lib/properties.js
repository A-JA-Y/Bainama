import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { seedProperties } from "@/data/seed";

const propertiesPath = path.join(process.cwd(), "data", "properties.json");

export async function getProperties() {
  try {
    return JSON.parse(await readFile(propertiesPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") {
      return seedProperties.map((property) => ({
        ...property,
        highlights: [...property.highlights],
      }));
    }
    throw error;
  }
}

export async function saveProperties(properties) {
  await mkdir(path.dirname(propertiesPath), { recursive: true });
  const temporaryPath = `${propertiesPath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(properties, null, 2)}\n`, "utf8");
  await rename(temporaryPath, propertiesPath);
}

export function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function validateProperty(input, current = {}) {
  const name = typeof input.name === "string" ? input.name.trim() : current.name;
  const location = typeof input.location === "string" ? input.location.trim() : current.location;
  const website = typeof input.website === "string" ? input.website.trim() : current.website;
  const image = typeof input.image === "string" ? input.image.trim() : current.image;

  if (!name || !location || !isWebUrl(website) || !isWebUrl(image)) {
    return { error: "Name, location, and valid website and image URLs are required." };
  }

  const text = (key, fallback = "") =>
    typeof input[key] === "string" ? input[key].trim() : current[key] || fallback;

  return {
    property: {
      ...current,
      slug: current.slug || slugify(name),
      name: name.slice(0, 120),
      location: location.slice(0, 120),
      website,
      image,
      price: text("price", "Price on request").slice(0, 80),
      category: text("category", "Residential").slice(0, 50),
      status: text("status", "Project").slice(0, 50),
      description: text("description", "Contact the developer for project details.").slice(0, 2000),
      highlights: Array.isArray(input.highlights)
        ? input.highlights.filter((item) => typeof item === "string").slice(0, 8).map((item) => item.slice(0, 160))
        : current.highlights || [],
    },
  };
}

function isWebUrl(value) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
