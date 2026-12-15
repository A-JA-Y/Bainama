"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import { Area, Check, Choice, ImageInput, ImageList, Section, Text, getIn, setIn } from "@/components/admin/fields";
import {
  AMENITY_SUGGESTIONS,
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
  PROPERTY_GROUPS,
  groupOf,
  listingPath,
} from "@/lib/listing-schema";

const today = () => new Date().toISOString().slice(0, 10);

const BLANK = {
  type: "factory",
  deal: "sale",
  status: "live",
  featured: false,
  title: "",
  city: "Noida",
  state: "Uttar Pradesh",
  area: "",
  locality: "",
  landmark: "",
  address: "",
  pincode: "",
  lat: "",
  lng: "",
  plotArea: "",
  plotAreaUnit: "sqm",
  coveredArea: "",
  coveredAreaUnit: "sqm",
  bedrooms: "",
  bathrooms: "",
  balconies: "",
  configuration: "",
  furnishing: "",
  facing: "",
  floorNumber: "",
  totalFloors: "",
  parkingCovered: "",
  parkingOpen: "",
  possession: "ready_to_move",
  possessionDate: "",
  buildingAgeYears: "",
  ownership: "",
  powerLoadKva: "",
  floorHeightM: "",
  roadWidthM: "",
  loadingDock: "",
  authority: "Noida",
  leaseholdYearsLeft: "",
  transferCharges: "",
  reraNumber: "",
  fireNoc: "unknown",
  price: "",
  rentMonthly: "",
  priceNegotiable: false,
  priceNote: "",
  maintenanceMonthly: "",
  securityDeposit: "",
  description: "",
  amenities: [],
  tags: [],
  photos: [],
  brochure: "",
  video: "",
  projectSlug: "",
  dateVerified: "",
};

const toForm = (listing) =>
  Object.fromEntries(Object.entries({ ...BLANK, ...listing }).map(([key, value]) => [key, value ?? (Array.isArray(BLANK[key]) ? [] : "")]));

export default function ListingEditor({ listing, areas }) {
  const router = useRouter();
  const isNew = !listing;
  const [form, setForm] = useState(() => toForm(listing || { ...BLANK, dateVerified: today() }));
  const [baseline, setBaseline] = useState(form);
  const [state, setState] = useState({ saving: false, error: "", saved: "" });
  const dirty = form !== baseline;
  const group = groupOf(form.type);
  const known = new Set(Object.values(AMENITY_SUGGESTIONS).flat());
  const [extraAmenities, setExtraAmenities] = useState(() => form.amenities.filter((item) => !known.has(item)).join(", "));
  const [tagText, setTagText] = useState(() => form.tags.join(", "));

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const bind = (...path) => ({ value: getIn(form, path) ?? "", onChange: (value) => setForm((previous) => setIn(previous, path, value)) });

  async function save(event) {
    event.preventDefault();
    setState({ saving: true, error: "", saved: "" });
    const response = await fetch(isNew ? "/api/admin/listings" : `/api/admin/listings/${listing.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).catch(() => null);
    const result = (await response?.json().catch(() => ({}))) || {};
    if (!response?.ok) {
      setState({ saving: false, error: result.error || "Could not save. Check your connection and try again.", saved: "" });
      return;
    }
    if (isNew) {
      router.replace(`/admin/listings/${result.listing.id}?created=1`);
      router.refresh();
      return;
    }
    const next = toForm(result.listing);
    setForm(next);
    setBaseline(next);
    setState({ saving: false, error: "", saved: `Saved at ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` });
    // Re-render the server parts (title, banners) and drop a one-off "?created=1" banner.
    router.replace(`/admin/listings/${listing.id}`, { scroll: false });
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Delete this listing? Its page will stop working. To keep the 30-day 'leased/sold' notice, change the status instead.")) return;
    setState({ saving: true, error: "", saved: "" });
    const response = await fetch(`/api/admin/listings/${listing.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setState({ saving: false, error: "Could not delete the listing.", saved: "" });
      return;
    }
    router.replace("/admin/listings?deleted=1");
    router.refresh();
  }

  const values = (items) => items.map((item) => ({ value: item.value, label: item.label }));
  const areaOptions = [{ value: "", label: "Not on an area page" }, ...areas.filter((area) => area.city === form.city || form.city === "Yamuna Expressway").map((area) => ({ value: area.slug, label: area.name }))];

  return (
    <form className="a-editor" onSubmit={save} noValidate>
      {state.error ? (
        <p className="a-alert a-alert--error" role="alert">
          {state.error}
        </p>
      ) : null}

      <Section title="What and where" description="Fill these in at the site visit.">
        <Choice
          label="Property class"
          options={values(PROPERTY_GROUPS)}
          value={group}
          onChange={(value) => setForm((previous) => ({ ...previous, type: LISTING_TYPES.find((item) => item.group === value).value }))}
        />
        <Choice label="Property type" options={values(LISTING_TYPES.filter((item) => item.group === group))} {...bind("type")} />
        <Choice label="Deal" options={values(LISTING_DEALS)} {...bind("deal")} />
        <Choice label="Status" hint="Draft is hidden. Leased or sold listings stay up for 30 days with a notice, then redirect to their area." options={values(LISTING_STATUSES)} {...bind("status")} />
        <Text label="Title (optional)" hint="Leave empty for an automatic title, e.g. 'Factory for sale in Ecotech 3'." maxLength={120} {...bind("title")} />
        <Check label="Featured" hint="Shown ahead of other listings." checked={form.featured} onChange={(value) => setForm((previous) => ({ ...previous, featured: value }))} />
        <Choice label="City" options={LISTING_CITIES} {...bind("city")} />
        <Choice label="Area page" options={areaOptions} {...bind("area")} />
        <Text label="Locality / sector / block" {...bind("locality")} />
        <Text label="Landmark" placeholder="e.g. Near Sector 62 metro" {...bind("landmark")} />
        <Text label="Pincode" inputMode="numeric" maxLength={6} {...bind("pincode")} />
        <Text label="Full address (for the team; not shown on the site)" wide {...bind("address")} />
        <Text label="Latitude (team only)" inputMode="decimal" hint="The public map shows the area centre, never this point." {...bind("lat")} />
        <Text label="Longitude (team only)" inputMode="decimal" {...bind("lng")} />
      </Section>

      <Section title="Size">
        <Text label="Plot area" inputMode="decimal" {...bind("plotArea")} />
        <Choice label="Plot area unit" options={values(AREA_UNITS)} {...bind("plotAreaUnit")} />
        <Text label="Covered / built-up area" inputMode="decimal" {...bind("coveredArea")} />
        <Choice label="Covered area unit" options={values(AREA_UNITS)} {...bind("coveredAreaUnit")} />
      </Section>

      {group === "residential" && form.type !== "plot" ? (
        <Section title="Home details">
          <Text label="Bedrooms" inputMode="numeric" hint="0 for a studio. Sets the “3 BHK” label." {...bind("bedrooms")} />
          <Text label="Bathrooms" inputMode="numeric" {...bind("bathrooms")} />
          <Text label="Balconies" inputMode="numeric" {...bind("balconies")} />
          <Text label="Configuration label (optional)" placeholder="e.g. 3 BHK + study" {...bind("configuration")} />
          <Choice label="Furnishing" options={values(FURNISHINGS)} {...bind("furnishing")} />
          <Choice label="Facing" options={[{ value: "", label: "Not known" }, ...values(FACINGS)]} {...bind("facing")} />
          <Text label="Floor number" inputMode="numeric" hint="0 = ground floor" {...bind("floorNumber")} />
          <Text label="Total floors" inputMode="numeric" {...bind("totalFloors")} />
          <Text label="Covered parking" inputMode="numeric" {...bind("parkingCovered")} />
          <Text label="Open parking" inputMode="numeric" {...bind("parkingOpen")} />
        </Section>
      ) : null}

      <Section title="Facts buyers ask for">
        <Choice label="Possession" options={values(POSSESSION_STATUSES)} {...bind("possession")} />
        {form.possession === "under_construction" ? <Text label="Possession date" placeholder="e.g. Dec 2027" {...bind("possessionDate")} /> : null}
        <Text label="Building age (years)" inputMode="numeric" {...bind("buildingAgeYears")} />
        {["commercial", "industrial"].includes(group) ? (
          <>
            <Text label="Power load (kVA)" inputMode="numeric" {...bind("powerLoadKva")} />
            <Text label="Floor height (m)" inputMode="decimal" {...bind("floorHeightM")} />
            <Text label="Loading dock" placeholder="e.g. Yes, 2 bays" {...bind("loadingDock")} />
            <Choice
              label="Fire NOC"
              options={[
                { value: "unknown", label: "Not confirmed" },
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ]}
              {...bind("fireNoc")}
            />
          </>
        ) : null}
        {group !== "residential" || form.type === "plot" ? <Text label="Approach road width (m)" inputMode="decimal" {...bind("roadWidthM")} /> : null}
        {form.type === "plot" ? <Choice label="Plot facing" options={[{ value: "", label: "Not known" }, ...values(FACINGS)]} {...bind("facing")} /> : null}
        <Choice label="Ownership" options={values(OWNERSHIPS)} {...bind("ownership")} />
        <Choice label="Authority" options={[{ value: "", label: "Not known" }, ...values(AUTHORITIES)]} {...bind("authority")} />
        <Text label="Leasehold years left" inputMode="numeric" {...bind("leaseholdYearsLeft")} />
        <Text label="Transfer charges (estimate)" placeholder="From the authority schedule" {...bind("transferCharges")} />
        <Text label="RERA number (if registered)" {...bind("reraNumber")} />
        <Text label="Linked project (optional)" hint="The slug of a project on this site, e.g. godrej-reserve-kandivali." {...bind("projectSlug")} />
      </Section>

      <Section title="Price">
        {form.deal === "rent" ? (
          <Text label="Rent per month (₹)" inputMode="numeric" placeholder="e.g. 600000" {...bind("rentMonthly")} />
        ) : (
          <Text label="Price (₹)" inputMode="numeric" placeholder="e.g. 120000000" {...bind("price")} />
        )}
        <Check label="Price is negotiable" checked={form.priceNegotiable} onChange={(value) => setForm((previous) => ({ ...previous, priceNegotiable: value }))} />
        <Text label="Maintenance per month (₹)" inputMode="numeric" {...bind("maintenanceMonthly")} />
        {form.deal === "rent" ? <Text label="Security deposit (₹)" inputMode="numeric" {...bind("securityDeposit")} /> : null}
        <Text label="Price note" placeholder="e.g. Negotiable; GST extra" {...bind("priceNote")} />
        <Text label="Date verified" type="date" hint="The date of the site visit; shown on the listing." {...bind("dateVerified")} />
      </Section>

      <Section title="Amenities and tags">
        <div className="a-field a-field--wide">
          <span className="a-label">Amenities</span>
          <div className="a-row" style={{ flexWrap: "wrap", gap: 12 }}>
            {AMENITY_SUGGESTIONS[group].map((item) => (
              <Check
                key={item}
                label={item}
                checked={form.amenities.includes(item)}
                onChange={(on) =>
                  setForm((previous) => ({
                    ...previous,
                    amenities: on ? [...previous.amenities, item] : previous.amenities.filter((other) => other !== item),
                  }))
                }
              />
            ))}
          </div>
        </div>
        <Text
          label="Other amenities (comma separated)"
          wide
          value={extraAmenities}
          onChange={(value) => {
            setExtraAmenities(value);
            const extras = value.split(",").map((item) => item.trim()).filter(Boolean);
            setForm((previous) => ({ ...previous, amenities: [...previous.amenities.filter((item) => known.has(item)), ...extras] }));
          }}
        />
        <Text
          label="Tags (comma separated)"
          wide
          hint="Keywords for search, e.g. corner plot, metro, near expressway."
          value={tagText}
          onChange={(value) => {
            setTagText(value);
            setForm((previous) => ({ ...previous, tags: value.split(",").map((item) => item.trim()).filter(Boolean) }));
          }}
        />
      </Section>

      <Section title="Description and photos">
        <Area label="Description" hint="Separate paragraphs with an empty line." rows={6} {...bind("description")} />
        <ImageList label="Photos" hint="Your own photos from the site visit (8 or more is ideal). The first photo is the cover image. Uploads go to your image storage (Amazon S3 when it is set up)." captionLabel="What the photo shows" {...{ items: form.photos, onChange: (value) => setForm((previous) => ({ ...previous, photos: value })) }} />
        <ImageInput label="Brochure (PDF)" accept="application/pdf" {...bind("brochure")} />
        <Text label="Video link (YouTube)" wide placeholder="https://www.youtube.com/watch?v=…" {...bind("video")} />
      </Section>

      <div className="a-savebar">
        <div className="a-savebar__status" aria-live="polite">
          {state.saved ? <span className="a-ok">{state.saved}</span> : dirty ? <span>Unsaved changes</span> : <span>No changes</span>}
        </div>
        {!isNew ? (
          <>
            <button type="button" className="a-btn a-btn--danger" onClick={remove} disabled={state.saving}>
              <Trash2 size={16} aria-hidden="true" /> Delete
            </button>
            <Link className="a-btn a-btn--ghost" href={listingPath(listing)} target="_blank">
              <ExternalLink size={16} aria-hidden="true" /> View page
            </Link>
          </>
        ) : null}
        <button type="submit" className="a-btn a-btn--primary" disabled={state.saving}>
          <Save size={16} aria-hidden="true" /> {state.saving ? "Saving…" : isNew ? "Create listing" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
