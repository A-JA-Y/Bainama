import { segmentOf, toSqm } from "@/lib/listing-schema";

/**
 * The site works with a flat "listing" object (listing.city, listing.plotAreaSqm, ...);
 * MongoDB stores the richer, nested Property document (models/Property.js).
 * These two functions are the only place that knows both shapes.
 */

const iso = (value) => (value ? new Date(value).toISOString() : "");
const day = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");
const nil = (value) => (value === undefined || value === null ? null : value);

/** Property document (from `.lean()`) -> the flat listing the pages and the admin form use. */
export function propertyToListing(doc) {
  const media = doc.media || {};
  const photos = [
    ...(media.coverImage ? [{ src: media.coverImage, alt: media.coverCaption || "" }] : []),
    ...(media.gallery || []).map((photo) => ({ src: photo.url, alt: photo.caption || "" })),
  ];
  const plot = doc.area?.plot || {};
  const covered = doc.area?.covered || {};
  const location = doc.location || {};
  const rent = doc.purpose === "rent";
  const tenancy = doc.tenancy || {};
  return {
    id: doc.listingId,
    refCode: doc.refCode || "",
    type: doc.category,
    group: doc.propertyType,
    // Worked out here as well, so records saved before segments existed are filed correctly.
    segment: segmentOf({ type: doc.category, deal: doc.purpose }),
    deal: doc.purpose,
    status: doc.status,
    statusChangedAt: iso(doc.statusChangedAt),
    featured: Boolean(doc.isFeatured),
    title: doc.title || "",
    description: doc.description || "",

    city: location.city || "",
    state: location.state || "",
    area: location.area || "",
    locality: location.locality || "",
    landmark: location.landmark || "",
    address: location.address || "",
    pincode: location.pincode || "",
    lat: nil(location.coordinates?.lat),
    lng: nil(location.coordinates?.lng),

    plotArea: nil(plot.value),
    plotAreaUnit: plot.unit || "sqm",
    plotAreaSqm: nil(plot.sqm),
    coveredArea: nil(covered.value),
    coveredAreaUnit: covered.unit || "sqm",
    coveredAreaSqm: nil(covered.sqm),

    price: rent ? null : nil(doc.price),
    rentMonthly: rent ? nil(doc.price) : null,
    rentPerSqft: rent ? nil(doc.rentPerSqft) : null,
    priceNegotiable: Boolean(doc.priceNegotiable),
    priceNote: doc.priceNote || "",
    maintenanceMonthly: nil(doc.maintenanceMonthly),
    securityDeposit: nil(doc.securityDeposit),

    tenantName: tenancy.tenant || "",
    tenantRentMonthly: nil(tenancy.rentMonthly),
    leaseTerm: tenancy.term || "",
    rentEscalation: tenancy.escalation || "",

    configuration: doc.configuration || "",
    bedrooms: nil(doc.bedrooms),
    bathrooms: nil(doc.bathrooms),
    balconies: nil(doc.balconies),
    furnishing: doc.furnishing || "",
    facing: doc.facing || "",
    floorNumber: nil(doc.floorNumber),
    totalFloors: nil(doc.totalFloors),
    parkingCovered: nil(doc.parking?.covered),
    parkingOpen: nil(doc.parking?.open),

    possession: doc.propertyStatus ?? "ready_to_move", // "" = not stated
    possessionDate: doc.possessionDate || "",
    buildingAgeYears: nil(doc.buildingAgeYears),
    ownership: doc.ownership || "",
    authority: doc.authority || "",
    leaseholdYearsLeft: nil(doc.leaseholdYearsLeft),
    transferCharges: doc.transferCharges || "",
    reraNumber: doc.reraNumber || "",
    fireNoc: doc.fireNoc || "unknown",
    powerLoadKva: nil(doc.powerLoadKva),
    floorHeightM: nil(doc.floorHeightM),
    loadingDock: doc.loadingDock || "",
    roadWidthM: nil(doc.roadWidthM),

    amenities: doc.amenities || [],
    tags: doc.tags || [],
    photos,
    brochure: media.brochure || "",
    video: media.video || "",
    projectSlug: doc.projectSlug || "",

    dateVerified: day(doc.dateVerified),
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  };
}

/** Flat, already-validated listing -> fields of a Property document. */
export function listingToProperty(listing) {
  const [cover, ...rest] = listing.photos || [];
  const hasCoords = listing.lat !== null && listing.lat !== undefined && listing.lng !== null && listing.lng !== undefined;
  const area = (value, unit) => (value ? { value, unit, sqm: toSqm(value, unit) } : undefined);
  return {
    refCode: listing.refCode || "",
    title: listing.title,
    description: listing.description,
    category: listing.type,
    purpose: listing.deal,
    status: listing.status,
    statusChangedAt: listing.statusChangedAt ? new Date(listing.statusChangedAt) : undefined,
    isFeatured: listing.featured,
    location: {
      address: listing.address,
      locality: listing.locality,
      landmark: listing.landmark,
      area: listing.area,
      city: listing.city,
      state: listing.state || "Uttar Pradesh",
      pincode: listing.pincode || undefined,
      coordinates: hasCoords ? { lat: listing.lat, lng: listing.lng } : undefined,
    },
    price: listing.deal === "rent" ? listing.rentMonthly ?? undefined : listing.price ?? undefined,
    rentPerSqft: listing.deal === "rent" ? listing.rentPerSqft ?? undefined : undefined,
    priceNegotiable: listing.priceNegotiable,
    priceNote: listing.priceNote,
    maintenanceMonthly: listing.maintenanceMonthly ?? undefined,
    securityDeposit: listing.securityDeposit ?? undefined,
    tenancy: {
      tenant: listing.tenantName || "",
      rentMonthly: listing.tenantRentMonthly ?? undefined,
      term: listing.leaseTerm || "",
      escalation: listing.rentEscalation || "",
    },
    area: { plot: area(listing.plotArea, listing.plotAreaUnit), covered: area(listing.coveredArea, listing.coveredAreaUnit) },
    configuration: listing.configuration,
    bedrooms: listing.bedrooms ?? undefined,
    bathrooms: listing.bathrooms ?? undefined,
    balconies: listing.balconies ?? undefined,
    furnishing: listing.furnishing,
    facing: listing.facing,
    floorNumber: listing.floorNumber ?? undefined,
    totalFloors: listing.totalFloors ?? undefined,
    parking: { covered: listing.parkingCovered ?? undefined, open: listing.parkingOpen ?? undefined },
    propertyStatus: listing.possession,
    possessionDate: listing.possessionDate,
    buildingAgeYears: listing.buildingAgeYears ?? undefined,
    ownership: listing.ownership,
    authority: listing.authority,
    leaseholdYearsLeft: listing.leaseholdYearsLeft ?? undefined,
    transferCharges: listing.transferCharges,
    reraNumber: listing.reraNumber,
    fireNoc: listing.fireNoc,
    powerLoadKva: listing.powerLoadKva ?? undefined,
    floorHeightM: listing.floorHeightM ?? undefined,
    loadingDock: listing.loadingDock,
    roadWidthM: listing.roadWidthM ?? undefined,
    amenities: listing.amenities,
    tags: listing.tags,
    media: {
      coverImage: cover?.src || "",
      coverCaption: cover?.alt || "",
      gallery: rest.map((photo) => ({ url: photo.src, caption: photo.alt || "" })),
      brochure: listing.brochure,
      video: listing.video,
    },
    projectSlug: listing.projectSlug,
    dateVerified: listing.dateVerified ? new Date(`${listing.dateVerified}T00:00:00Z`) : undefined,
  };
}
