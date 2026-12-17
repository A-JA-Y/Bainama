import "server-only";
import { cache } from "react";
import { AREA_SLUGS } from "@/data/content/areas";
import { connectDB, dbConfigured } from "@/lib/db";
import {
  AREA_UNITS,
  AUTHORITIES,
  FACINGS,
  FURNISHINGS,
  LISTING_CITIES,
  LISTING_DEALS,
  LISTING_STATUSES,
  LISTING_TYPES,
  OWNERSHIPS,
  POSSESSION_STATUSES,
  isClosedPastGrace,
  toSqm,
} from "@/lib/listing-schema";
import { listingToProperty, propertyToListing } from "@/lib/property-mapper";
import { CounterModel, PropertyModel } from "@/models/Property";
import { bool, imageRef, isoDate, list, num, oneOf, str, text, today, webUrl } from "@/lib/validation";

const values = (items) => items.map((item) => item.value);

let warned = false;
/** Reads never throw for a missing database setting, so the public site still renders (empty) before MongoDB is set up. */
async function ready() {
  if (dbConfigured()) {
    await connectDB();
    return true;
  }
  if (!warned) {
    warned = true;
    console.warn("[listings] MONGODB_URI is not set: showing no listings. Add it to the environment (see .env.example).");
  }
  return false;
}

const byFeaturedThenNewest = (a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id;

export const getAllListings = cache(async () => {
  if (!(await ready())) return [];
  const docs = await PropertyModel.find({}).lean();
  return docs.map(propertyToListing).sort(byFeaturedThenNewest);
});

/** Listings shown in hubs and area pages: live ones only. */
export const getLiveListings = cache(async () => (await getAllListings()).filter((item) => item.status === "live"));

/** Listings that still have a public page: live, or leased/sold within the grace period. Drafts are never public. */
export const getPublicListings = cache(async () =>
  (await getAllListings()).filter((item) => item.status === "live" || (item.status !== "draft" && !isClosedPastGrace(item))),
);

export async function getListing(id) {
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || !(await ready())) return null;
  const doc = await PropertyModel.findOne({ listingId }).lean();
  return doc ? propertyToListing(doc) : null;
}

/** The listing that carries the team's reference code (e.g. "W-008"), if there is one. */
export async function getListingByRefCode(refCode) {
  const code = str(refCode, 40);
  if (!code || !(await ready())) return null;
  const doc = await PropertyModel.findOne({ refCode: code }).lean();
  return doc ? propertyToListing(doc) : null;
}

/** Cleans the admin form's data into the flat listing shape. Returns `{ listing }` or `{ error }`. */
export function normalizeListing(input, existing = null) {
  if (!input || typeof input !== "object") return { error: "Invalid listing data." };
  const type = oneOf(input.type, values(LISTING_TYPES), "");
  const deal = oneOf(input.deal, values(LISTING_DEALS), "");
  if (!type || !deal) return { error: "Choose a property type and deal." };
  const city = oneOf(input.city, LISTING_CITIES, "");
  if (!city) return { error: `Choose the city (${LISTING_CITIES.join(", ")}).` };
  const status = oneOf(input.status, values(LISTING_STATUSES), "live");
  const photos = list(input.photos, (item) => {
    const src = imageRef(typeof item === "string" ? item : item?.src);
    return src ? { src, alt: str(item?.alt, 160) } : null;
  }, 24);
  const unit = (value) => oneOf(value, values(AREA_UNITS), "sqm");
  const plotArea = num(input.plotArea ?? input.plotAreaSqm);
  const coveredArea = num(input.coveredArea ?? input.coveredAreaSqm);
  const plotAreaUnit = unit(input.plotArea === undefined ? "sqm" : input.plotAreaUnit);
  const coveredAreaUnit = unit(input.coveredArea === undefined ? "sqm" : input.coveredAreaUnit);
  const lat = num(input.lat, { min: -90, max: 90 });
  const lng = num(input.lng, { min: -180, max: 180 });
  const bedrooms = num(input.bedrooms, { max: 20 });
  const pincode = str(input.pincode, 6);
  const preleased = deal === "pre-leased";
  const verified = isoDate(input.dateVerified);

  const listing = {
    id: existing?.id ?? null,
    refCode: str(input.refCode, 40),
    type,
    deal,
    status,
    statusChangedAt:
      existing && existing.status === status ? existing.statusChangedAt || "" : status === "live" || status === "draft" ? "" : new Date().toISOString(),
    featured: bool(input.featured),
    title: str(input.title, 120),
    description: text(input.description, 4000),

    city,
    state: str(input.state, 60) || "Uttar Pradesh",
    area: AREA_SLUGS.includes(input.area) ? input.area : "",
    locality: str(input.locality, 80),
    landmark: str(input.landmark, 120),
    address: str(input.address, 200),
    pincode: /^\d{6}$/.test(pincode) ? pincode : "",
    lat: lat !== null && lng !== null ? lat : null,
    lng: lat !== null && lng !== null ? lng : null,

    plotArea,
    plotAreaUnit,
    plotAreaSqm: toSqm(plotArea, plotAreaUnit),
    coveredArea,
    coveredAreaUnit,
    coveredAreaSqm: toSqm(coveredArea, coveredAreaUnit),

    price: deal === "rent" ? null : num(input.price),
    rentMonthly: deal === "rent" ? num(input.rentMonthly) : null,
    rentPerSqft: deal === "rent" ? num(input.rentPerSqft, { max: 100000 }) : null,
    priceNegotiable: bool(input.priceNegotiable),
    priceNote: str(input.priceNote, 160),
    maintenanceMonthly: num(input.maintenanceMonthly),
    securityDeposit: num(input.securityDeposit),

    // The sitting tenant's lease: only a preleased property has one.
    tenantName: preleased ? str(input.tenantName, 120) : "",
    tenantRentMonthly: preleased ? num(input.tenantRentMonthly) : null,
    leaseTerm: preleased ? str(input.leaseTerm, 120) : "",
    rentEscalation: preleased ? str(input.rentEscalation, 120) : "",

    configuration: str(input.configuration, 40),
    bedrooms,
    bathrooms: num(input.bathrooms, { max: 20 }),
    balconies: num(input.balconies, { max: 20 }),
    furnishing: oneOf(input.furnishing, values(FURNISHINGS), ""),
    facing: oneOf(input.facing, ["", ...values(FACINGS)], ""),
    floorNumber: num(input.floorNumber, { min: -3, max: 200 }),
    totalFloors: num(input.totalFloors, { max: 200 }),
    parkingCovered: num(input.parkingCovered, { max: 500 }),
    parkingOpen: num(input.parkingOpen, { max: 500 }),

    possession: oneOf(input.possession, values(POSSESSION_STATUSES), "ready_to_move"),
    possessionDate: str(input.possessionDate, 40),
    buildingAgeYears: num(input.buildingAgeYears, { max: 200 }),
    ownership: oneOf(input.ownership, values(OWNERSHIPS), ""),
    authority: oneOf(input.authority, [...values(AUTHORITIES), ""], ""),
    leaseholdYearsLeft: num(input.leaseholdYearsLeft, { max: 999 }),
    transferCharges: str(input.transferCharges, 160),
    reraNumber: str(input.reraNumber, 60),
    fireNoc: oneOf(input.fireNoc, ["yes", "no", "unknown"], "unknown"),
    powerLoadKva: num(input.powerLoadKva),
    floorHeightM: num(input.floorHeightM, { max: 100 }),
    loadingDock: str(input.loadingDock, 80),
    roadWidthM: num(input.roadWidthM, { max: 500 }),

    amenities: list(input.amenities, (item) => str(item, 60), 40),
    tags: list(input.tags, (item) => str(item, 40), 20),
    photos,
    brochure: imageRef(input.brochure),
    video: webUrl(input.video),
    projectSlug: str(input.projectSlug, 100),

    // The date of the team's site visit. An empty value means "not verified yet" and is kept as such:
    // the site then shows no verified date for the listing. Left out altogether, it defaults to today.
    dateVerified: verified || (input.dateVerified === "" ? "" : existing?.dateVerified || today()),
  };
  if (!listing.plotAreaSqm && !listing.coveredAreaSqm) return { error: "Enter the plot area or the covered area." };
  if (!listing.configuration && typeof bedrooms === "number") listing.configuration = bedrooms === 0 ? "Studio" : `${bedrooms} BHK`;
  return { listing };
}

function validationMessage(error) {
  if (error?.name === "ValidationError") {
    return `Please check: ${Object.values(error.errors).map((item) => item.message).join("; ")}`;
  }
  return null;
}

/** Next public listing number. Atomic, never reused, starts at 1001. */
async function nextListingId() {
  await CounterModel.updateOne({ _id: "listingId" }, { $setOnInsert: { seq: 1000 } }, { upsert: true }).catch((error) => {
    if (error.code !== 11000) throw error; // two servers raced to create it: fine
  });
  const counter = await CounterModel.findOneAndUpdate({ _id: "listingId" }, { $inc: { seq: 1 } }, { returnDocument: "after" }).lean();
  // If listings were imported with higher numbers, never hand out one that is taken.
  const highest = await PropertyModel.findOne({}).sort({ listingId: -1 }).select("listingId").lean();
  if (highest && highest.listingId >= counter.seq) {
    const bumped = await CounterModel.findOneAndUpdate(
      { _id: "listingId" },
      { $max: { seq: highest.listingId + 1 } },
      { returnDocument: "after" },
    ).lean();
    return bumped.seq;
  }
  return counter.seq;
}

export async function createListing(input, { createdBy = "" } = {}) {
  const { listing, error } = normalizeListing(input);
  if (error) return { error };
  await connectDB();
  try {
    const created = await PropertyModel.create({
      ...listingToProperty(listing),
      listingId: await nextListingId(),
      createdBy: createdBy || undefined,
    });
    return { listing: propertyToListing(created.toObject()) };
  } catch (caught) {
    const message = validationMessage(caught);
    if (message) return { error: message };
    throw caught;
  }
}

export async function updateListing(id, input) {
  await connectDB();
  const doc = await PropertyModel.findOne({ listingId: Number(id) });
  if (!doc) return { error: "Listing not found.", status: 404 };
  const { listing, error } = normalizeListing(input, propertyToListing(doc.toObject()));
  if (error) return { error };
  try {
    // Replace the content fields wholesale so a cleared form field is cleared in the database too.
    doc.set(listingToProperty(listing));
    await doc.save();
    return { listing: propertyToListing(doc.toObject()) };
  } catch (caught) {
    const message = validationMessage(caught);
    if (message) return { error: message };
    throw caught;
  }
}

export async function deleteListing(id) {
  await connectDB();
  const { deletedCount } = await PropertyModel.deleteOne({ listingId: Number(id) });
  if (!deletedCount) return { error: "Listing not found.", status: 404 };
  return { ok: true };
}
