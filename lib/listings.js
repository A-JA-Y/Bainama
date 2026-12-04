import "server-only";
import { cache } from "react";
import seedListings from "@/data/seed/listings.json";
import { AREA_SLUGS } from "@/data/content/areas";
import {
  AUTHORITIES,
  LISTING_CITIES,
  LISTING_DEALS,
  LISTING_STATUSES,
  LISTING_TYPES,
  isClosedPastGrace,
} from "@/lib/listing-schema";
import { readCollection, updateCollection, writeCollection } from "@/lib/store";
import { imageRef, isoDate, list, num, oneOf, str, text, today } from "@/lib/validation";

export const getAllListings = cache(async () =>
  (await readCollection("listings", seedListings)).sort((a, b) => b.id - a.id),
);

/** Listings shown in hubs and area pages: live ones only. */
export const getLiveListings = cache(async () => (await getAllListings()).filter((item) => item.status === "live"));

/** Listings that still have a public page: live, or closed within the grace period. */
export const getPublicListings = cache(async () =>
  (await getAllListings()).filter((item) => item.status === "live" || !isClosedPastGrace(item)),
);

export async function getListing(id) {
  return (await getAllListings()).find((item) => item.id === Number(id)) || null;
}

const values = (items) => items.map((item) => item.value);

export function normalizeListing(input, existing = null) {
  if (!input || typeof input !== "object") return { error: "Invalid listing data." };
  const type = oneOf(input.type, values(LISTING_TYPES), "");
  const deal = oneOf(input.deal, values(LISTING_DEALS), "");
  if (!type || !deal) return { error: "Choose a property type and deal." };
  const city = oneOf(input.city, LISTING_CITIES, "");
  if (!city) return { error: "Choose the city (Noida, Greater Noida or Yamuna Expressway)." };
  const status = oneOf(input.status, values(LISTING_STATUSES), "live");
  const photos = list(input.photos, (item) => {
    const src = imageRef(typeof item === "string" ? item : item?.src);
    return src ? { src, alt: str(item?.alt, 160) } : null;
  }, 24);

  const listing = {
    id: existing?.id ?? null,
    type,
    deal,
    status,
    statusChangedAt:
      existing && existing.status === status ? existing.statusChangedAt || "" : status === "live" ? "" : new Date().toISOString(),
    title: str(input.title, 120),
    city,
    area: AREA_SLUGS.includes(input.area) ? input.area : "",
    locality: str(input.locality, 80),
    address: str(input.address, 200),
    plotAreaSqm: num(input.plotAreaSqm),
    coveredAreaSqm: num(input.coveredAreaSqm),
    buildingAgeYears: num(input.buildingAgeYears, { max: 200 }),
    powerLoadKva: num(input.powerLoadKva),
    floorHeightM: num(input.floorHeightM, { max: 100 }),
    loadingDock: str(input.loadingDock, 80),
    authority: oneOf(input.authority, values(AUTHORITIES), ""),
    leaseholdYearsLeft: num(input.leaseholdYearsLeft, { max: 999 }),
    transferCharges: str(input.transferCharges, 160),
    fireNoc: oneOf(input.fireNoc, ["yes", "no", "unknown"], "unknown"),
    price: num(input.price),
    rentMonthly: num(input.rentMonthly),
    priceNote: str(input.priceNote, 160),
    description: text(input.description, 4000),
    photos,
    dateVerified: isoDate(input.dateVerified) || today(),
    createdAt: existing?.createdAt || new Date().toISOString(),
  };
  if (!listing.plotAreaSqm && !listing.coveredAreaSqm) return { error: "Enter the plot area or the covered area." };
  if (!listing.area && !listing.locality) return { error: "Choose an area or type the locality." };

  const comparable = (value) => JSON.stringify({ ...value, id: undefined, updatedAt: undefined, createdAt: undefined });
  listing.updatedAt = existing && comparable(existing) === comparable(listing) ? existing.updatedAt : new Date().toISOString();
  return { listing };
}

export async function createListing(input) {
  const { listing, error } = normalizeListing(input);
  if (error) return { error };
  return updateCollection("listings", seedListings, async (listings) => {
    // IDs are never reused, so an old link to a deleted listing cannot land on a new one.
    const counter = await readCollection("listing-counter", { lastId: 1000 });
    const id = listings.reduce((max, item) => Math.max(max, item.id), Number(counter.lastId) || 1000) + 1;
    await writeCollection("listing-counter", { lastId: id });
    const created = { ...listing, id };
    return { value: [created, ...listings], result: { listing: created } };
  });
}

export async function updateListing(id, input) {
  return updateCollection("listings", seedListings, (listings) => {
    const index = listings.findIndex((item) => item.id === Number(id));
    if (index === -1) return { value: listings, result: { error: "Listing not found.", status: 404 } };
    const { listing, error } = normalizeListing(input, listings[index]);
    if (error) return { value: listings, result: { error } };
    const next = [...listings];
    next[index] = { ...listing, id: listings[index].id };
    return { value: next, result: { listing: next[index] } };
  });
}

export async function deleteListing(id) {
  return updateCollection("listings", seedListings, (listings) => {
    const next = listings.filter((item) => item.id !== Number(id));
    if (next.length === listings.length) return { value: listings, result: { error: "Listing not found.", status: 404 } };
    return { value: next, result: { ok: true } };
  });
}
