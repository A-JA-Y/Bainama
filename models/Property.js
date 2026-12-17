import mongoose from "mongoose";
import {
  AREA_UNITS,
  AUTHORITIES,
  FACINGS,
  FURNISHINGS,
  LISTING_CITIES,
  LISTING_DEALS,
  LISTING_SEGMENTS,
  LISTING_STATUSES,
  LISTING_TYPES,
  OWNERSHIPS,
  POSSESSION_STATUSES,
  PROPERTY_GROUPS,
  groupOf,
  segmentOf,
  toSqm,
} from "@/lib/listing-schema";

const { Schema } = mongoose;
const values = (items) => items.map((item) => item.value);

/** A measured area. `sqm` is always filled in so the site can compare and rank across units. */
const AreaSchema = new Schema(
  {
    value: { type: Number, min: 0 },
    unit: { type: String, enum: values(AREA_UNITS), default: "sqm" },
    sqm: { type: Number, min: 0 },
  },
  { _id: false },
);

const PhotoSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    caption: { type: String, trim: true, maxlength: 160, default: "" },
  },
  { _id: false },
);

const PropertySchema = new Schema(
  {
    // Public number used in the page address (/listing/1001-factory-ecotech-3). Never reused.
    listingId: { type: Number, required: true, unique: true },
    // The team's own reference for the property (e.g. "W-008"). Not shown on the site.
    refCode: { type: String, trim: true, maxlength: 40, default: "", index: true },

    // Basic info
    title: { type: String, trim: true, maxlength: 120, default: "" }, // empty = generated title
    description: { type: String, trim: true, maxlength: 4000, default: "" },

    // What it is: category is the specific kind and purpose the deal (see lib/listing-schema.js).
    // propertyType (the broad class) and segment (its place in the site structure: commercial,
    // industrial, warehouse, preleased...) are worked out from those two before every save.
    propertyType: { type: String, enum: values(PROPERTY_GROUPS), required: true, index: true },
    segment: { type: String, enum: values(LISTING_SEGMENTS), index: true },
    category: { type: String, enum: values(LISTING_TYPES), required: true, index: true },
    purpose: { type: String, enum: values(LISTING_DEALS), required: true, index: true },

    // Location
    location: {
      address: { type: String, trim: true, maxlength: 200, default: "" }, // team only, not shown on the site
      locality: { type: String, trim: true, maxlength: 80, default: "" },
      landmark: { type: String, trim: true, maxlength: 120, default: "" },
      area: { type: String, trim: true, default: "" }, // slug of the /areas/<area> page
      city: { type: String, enum: LISTING_CITIES, required: true },
      state: { type: String, trim: true, default: "Uttar Pradesh" },
      pincode: { type: String, trim: true, match: [/^\d{6}$/, "Pincode must be 6 digits"] },
      coordinates: { lat: { type: Number, min: -90, max: 90 }, lng: { type: Number, min: -180, max: 180 } },
    },

    // Pricing. For rent, `price` is the monthly rent, and rentPerSqft the rate when the rent
    // is quoted per sq ft a month instead of (or as well as) a total.
    price: { type: Number, min: 0, index: true },
    rentPerSqft: { type: Number, min: 0 },
    priceNegotiable: { type: Boolean, default: false },
    priceNote: { type: String, trim: true, maxlength: 160, default: "" },
    maintenanceMonthly: { type: Number, min: 0 },
    securityDeposit: { type: Number, min: 0 },

    // Preleased only: the sitting tenant and the lease the buyer takes over.
    tenancy: {
      tenant: { type: String, trim: true, maxlength: 120, default: "" }, // "Private bank", "IT company"
      rentMonthly: { type: Number, min: 0 },
      term: { type: String, trim: true, maxlength: 120, default: "" }, // "9 years from 2023, lock-in 3 years"
      escalation: { type: String, trim: true, maxlength: 120, default: "" }, // "15% every 3 years"
    },

    // Size
    area: { plot: AreaSchema, covered: AreaSchema },

    // Home details (residential)
    configuration: { type: String, trim: true, maxlength: 40, default: "" }, // "3 BHK", "Studio"
    bedrooms: { type: Number, min: 0, max: 20 },
    bathrooms: { type: Number, min: 0, max: 20 },
    balconies: { type: Number, min: 0, max: 20 },
    furnishing: { type: String, enum: [...values(FURNISHINGS), ""], default: "" },
    facing: { type: String, enum: ["", ...values(FACINGS)], default: "" },
    floorNumber: { type: Number, min: -3, max: 200 },
    totalFloors: { type: Number, min: 0, max: 200 },
    parking: { covered: { type: Number, min: 0, max: 500 }, open: { type: Number, min: 0, max: 500 } },

    // Building, tenure and approvals (commercial, industrial, plots)
    propertyStatus: { type: String, enum: values(POSSESSION_STATUSES), default: "ready_to_move" }, // "" = not stated
    possessionDate: { type: String, trim: true, maxlength: 40, default: "" }, // "Dec 2027"
    buildingAgeYears: { type: Number, min: 0, max: 200 },
    ownership: { type: String, enum: [...values(OWNERSHIPS), ""], default: "" },
    authority: { type: String, enum: [...values(AUTHORITIES), ""], default: "" },
    leaseholdYearsLeft: { type: Number, min: 0, max: 999 },
    transferCharges: { type: String, trim: true, maxlength: 160, default: "" },
    reraNumber: { type: String, trim: true, maxlength: 60, default: "" },
    fireNoc: { type: String, enum: ["yes", "no", "unknown"], default: "unknown" },
    powerLoadKva: { type: Number, min: 0 },
    floorHeightM: { type: Number, min: 0, max: 100 },
    loadingDock: { type: String, trim: true, maxlength: 80, default: "" },
    roadWidthM: { type: Number, min: 0, max: 500 },

    amenities: { type: [String], default: [] },
    tags: { type: [String], default: [] },

    // Visibility. `draft` is hidden everywhere; leased/sold pages stay up for 30 days.
    status: { type: String, enum: values(LISTING_STATUSES), default: "live", index: true },
    statusChangedAt: { type: Date },
    isFeatured: { type: Boolean, default: false, index: true },
    dateVerified: { type: Date }, // the site visit; shown on the listing

    // Media. URLs point at S3 (or /media/... when stored locally). The first photo is the cover image.
    media: {
      coverImage: { type: String, trim: true, default: "" },
      coverCaption: { type: String, trim: true, maxlength: 160, default: "" },
      gallery: { type: [PhotoSchema], default: [] },
      brochure: { type: String, trim: true, default: "" },
      video: { type: String, trim: true, default: "" }, // YouTube or other video link
    },

    // Optional link to one of the new-launch projects, by its slug (/projects/<slug>)
    projectSlug: { type: String, trim: true, default: "", index: true },

    // The admin e-mail that created the record
    createdBy: { type: String, trim: true, lowercase: true },
  },
  { timestamps: true },
);

// Keep the derived fields honest whatever the caller sends.
PropertySchema.pre("validate", function derive() {
  this.propertyType = groupOf(this.category);
  this.segment = segmentOf({ type: this.category, deal: this.purpose });
  for (const key of ["plot", "covered"]) {
    const area = this.area?.[key];
    if (area?.value) area.sqm = toSqm(area.value, area.unit);
  }
  if (!this.configuration && typeof this.bedrooms === "number") {
    this.configuration = this.bedrooms === 0 ? "Studio" : `${this.bedrooms} BHK`;
  }
});

// The listing pages' common queries.
PropertySchema.index({ status: 1, category: 1, purpose: 1, "location.city": 1 });
PropertySchema.index({ status: 1, segment: 1, purpose: 1, "location.city": 1 });
PropertySchema.index({ status: 1, "location.area": 1 });
PropertySchema.index({ status: 1, propertyType: 1, price: 1 });

/** Separate counter so listing numbers are never reused, even after a delete. */
const CounterSchema = new Schema({ _id: String, seq: { type: Number, default: 1000 } });

export const PropertyModel = mongoose.models.Property || mongoose.model("Property", PropertySchema);
export const CounterModel = mongoose.models.Counter || mongoose.model("Counter", CounterSchema);
