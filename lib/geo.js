// Map coordinates. Safe to import anywhere.
// Pins are deliberately approximate: a project sits at its locality, a commercial
// listing at the centre of its area, never at the exact plot.
import { AREAS } from "@/data/content/areas";

/** Roughly India and its neighbours, so a typo cannot put a pin in the ocean. */
const BOUNDS = { minLat: 5, maxLat: 38, minLng: 66, maxLng: 99 };

/** Centre of each city we list commercial property in, for listings without an area. */
const CITY_CENTRES = {
  Noida: { lat: 28.5706, lng: 77.3272 },
  "Greater Noida": { lat: 28.4744, lng: 77.504 },
  "Greater Noida West": { lat: 28.6092, lng: 77.4355 },
  "Yamuna Expressway": { lat: 28.3493, lng: 77.537 },
};

/** `{ lat, lng }` rounded to about 10 m, or null when either number is missing or implausible. */
export function coords(value) {
  if (!value || typeof value !== "object") return null;
  if (value.lat === "" || value.lng === "" || value.lat === null || value.lng === null) return null;
  const lat = Number(value.lat);
  const lng = Number(value.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < BOUNDS.minLat || lat > BOUNDS.maxLat || lng < BOUNDS.minLng || lng > BOUNDS.maxLng) return null;
  return { lat: Math.round(lat * 1e4) / 1e4, lng: Math.round(lng * 1e4) / 1e4 };
}

export function areaCoords(slug) {
  return coords(AREAS.find((area) => area.slug === slug));
}

/** A project's pin: its own coordinates, else the centre of its area page. */
export function projectCoords(project) {
  return coords(project?.geo) || areaCoords(project?.area);
}

/** A listing's pin: the centre of its area, else of its city. Never the exact plot. */
export function listingCoords(listing) {
  return areaCoords(listing?.area) || coords(CITY_CENTRES[listing?.city]);
}
