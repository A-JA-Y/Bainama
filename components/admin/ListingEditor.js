"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import { Area, Check, Choice, ImageInput, ImageList, Pick, Section, Text, getIn, setIn } from "@/components/admin/fields";
import { formatInr } from "@/lib/format";
import {
  AMENITY_SUGGESTIONS,
  AREA_UNITS,
  AUTHORITIES,
  FACINGS,
  FURNISHINGS,
  LISTING_CITIES,
  LISTING_DEALS,
  LISTING_SEGMENTS,
  LISTING_STATUSES,
  OWNERSHIPS,
  POSSESSION_STATUSES,
  dealMode,
  groupOf,
  listingBrowsePath,
  listingHub,
  listingPath,
  listingYield,
  rentRateLabel,
  segmentInfo,
  segmentOf,
  segmentTypeOf,
  segmentTypes,
  typeShort,
} from "@/lib/listing-schema";

const BLANK = {
  type: "office",
  deal: "sale",
  status: "live",
  featured: false,
  title: "",
  refCode: "",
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
  coveredAreaUnit: "sqft",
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
  possession: "",
  possessionDate: "",
  buildingAgeYears: "",
  ownership: "",
  powerLoadKva: "",
  floorHeightM: "",
  roadWidthM: "",
  loadingDock: "",
  authority: "",
  leaseholdYearsLeft: "",
  transferCharges: "",
  reraNumber: "",
  fireNoc: "unknown",
  price: "",
  rentMonthly: "",
  rentPerSqft: "",
  priceNegotiable: false,
  priceNote: "",
  maintenanceMonthly: "",
  securityDeposit: "",
  tenantName: "",
  tenantRentMonthly: "",
  leaseTerm: "",
  rentEscalation: "",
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

const PLOT_TYPES = ["plot", "industrial-plot", "commercial-plot", "agricultural-land"];
const DEAL_CHOICES = { sale: "Buy (for sale)", rent: "Rent / Lease" };
const filled = (value) => (Array.isArray(value) ? value.length > 0 : value !== "" && value !== null && value !== undefined && value !== false);
/** "₹12 Cr" under a rupee field, so a missing or extra zero is seen at once. */
const inWords = (value) => (Number(value) > 0 ? `= ${formatInr(Number(value))}` : "");

/** Where the listing will be found on the site: "Commercial → Buy → Office", and that page's address. */
function filedUnder(form) {
  const segment = segmentInfo(segmentOf(form));
  const path = listingBrowsePath(form);
  if (!segment || !path) {
    const hub = listingHub(form.type);
    return { text: `${segment?.label || "Other"}: listed on the ${hub.name} pages`, path: hub.path };
  }
  const option = segment.types.length > 1 ? segmentTypeOf(segment, form) : "";
  const steps = [segment.label, segment.deals.length > 1 ? (dealMode(form.deal) === "rent" ? "Rent / Lease" : "Buy") : "Buy only"];
  if (segment.types.length > 1) steps.push(option ? typeShort(option) : "All");
  return { text: steps.join(" → "), path };
}

export default function ListingEditor({ listing, areas }) {
  const router = useRouter();
  const isNew = !listing;
  const [form, setForm] = useState(() => toForm(listing || BLANK));
  const [baseline, setBaseline] = useState(form);
  const [state, setState] = useState({ saving: false, error: "", saved: "" });
  const dirty = form !== baseline;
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
  const set = (key) => (value) => setForm((previous) => ({ ...previous, [key]: value }));

  // ----- What kind of property this is decides which questions the form asks -----
  const segment = segmentOf(form);
  const info = segmentInfo(segment);
  const group = groupOf(form.type);
  const preleased = form.deal === "pre-leased";
  const rent = form.deal === "rent";
  const plot = PLOT_TYPES.includes(form.type);
  const home = group === "residential" && !plot;
  const unit = group === "commercial" && !plot; // an office, shop, showroom or floor inside a building
  const works = group === "industrial" && !plot; // a factory, shed or warehouse
  // A field that does not belong to this kind of property is still shown when the listing already
  // has a value in it, so nothing saved earlier is hidden from the person editing.
  const had = (...keys) => keys.some((key) => filled(baseline[key]));
  const show = {
    coveredArea: !plot || had("coveredArea"),
    rooms: home || had("bedrooms", "bathrooms", "balconies", "configuration"),
    furnishing: home || unit || had("furnishing"),
    facing: home || plot || had("facing"),
    floors: home || unit || had("floorNumber", "totalFloors"),
    parking: home || unit || had("parkingCovered", "parkingOpen"),
    buildingAge: !plot || had("buildingAgeYears"),
    power: unit || works || had("powerLoadKva"),
    fireNoc: unit || works || (baseline.fireNoc && baseline.fireNoc !== "unknown"),
    floorHeight: works || had("floorHeightM"),
    loadingDock: works || had("loadingDock"),
    roadWidth: group !== "residential" || plot || had("roadWidthM"),
    rera: group === "residential" || had("reraNumber"),
    project: group === "residential" || had("projectSlug"),
    brochure: group === "residential" || had("brochure"),
    maintenance: rent || home || had("maintenanceMonthly"),
  };
  const unitDetails = show.rooms || show.furnishing || show.facing || show.floors || show.parking;

  function chooseSegment(value) {
    const next = segmentInfo(value);
    if (!next) return;
    setForm((previous) => {
      const deal = next.deals.includes(previous.deal) ? previous.deal : next.deals[0];
      // An office stays an office when it becomes preleased; a factory moved to Commercial starts again from the first type.
      const keeps = [...next.types, ...next.moreTypes].includes(previous.type) && segmentOf({ type: previous.type, deal }) === value;
      return { ...previous, deal, type: keeps ? previous.type : next.types[0] };
    });
  }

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
  const typeChoices = values(segmentTypes(segment, form.type));
  const filed = filedUnder(form);
  const cityAreas = areas.filter((area) => area.city === form.city || form.city === "Yamuna Expressway");
  const areaOptions = [{ value: "", label: "Not on an area page" }, ...cityAreas.map((area) => ({ value: area.slug, label: area.name }))];
  // "Sector 63" typed as the locality, and Sector 63 has an area page: offer to file the listing there.
  const areaMatch = !form.area ? cityAreas.find((area) => area.name.toLowerCase() === form.locality.trim().toLowerCase()) : null;
  const rentalYield = listingYield({ deal: form.deal, price: Number(form.price), tenantRentMonthly: Number(form.tenantRentMonthly) });

  return (
    <form className="a-editor" onSubmit={save} noValidate>
      <Section title="1. What it is" description="The site files every listing by segment, then Buy or Rent / Lease, then type. The rest of this form follows what you choose here.">
        <Pick label="Segment" options={values(LISTING_SEGMENTS)} value={segment} onChange={chooseSegment} />
        {info.deals.length > 1 ? (
          <Pick label="For" options={info.deals.map((deal) => ({ value: deal, label: DEAL_CHOICES[deal] || LISTING_DEALS.find((item) => item.value === deal)?.label || deal }))} value={form.deal} onChange={set("deal")} />
        ) : (
          <div className="a-field a-field--wide">
            <span className="a-label">For</span>
            <p className="a-static">Buy only. A preleased property is sold with its tenant in place; the rent it earns goes under Price.</p>
          </div>
        )}
        {typeChoices.length > 1 ? <Choice label="Type" options={typeChoices} {...bind("type")} /> : null}
        <Choice label="Status" hint="Draft is hidden. Leased or sold listings stay up for 30 days with a notice, then redirect to their area." options={values(LISTING_STATUSES)} {...bind("status")} />
        <p className="a-filed a-field--wide">
          <span>On the site under</span> <strong>{filed.text}</strong> <code>{filed.path}</code>
        </p>
        <Text label="Title (optional)" hint="Leave empty for an automatic title, e.g. 'Factory for sale in Ecotech 3'." maxLength={120} {...bind("title")} />
        <Text label="Reference code (optional)" hint="Your own code for this property, e.g. W-008. For the team; not shown on the site." maxLength={40} {...bind("refCode")} />
        <Check label="Featured" hint="Shown ahead of other listings." checked={form.featured} onChange={set("featured")} />
      </Section>

      <Section title="2. Where it is" description="City and locality are what buyers filter by.">
        <Choice label="City" options={LISTING_CITIES} {...bind("city")} />
        <Text label="Locality / sector / block" placeholder="e.g. Sector 63, Ecotech 3, Site 5" {...bind("locality")} />
        <div className="a-field">
          <Choice label="Area page (optional)" hint="Also lists the property on that area's guide page." options={areaOptions} {...bind("area")} />
          {areaMatch ? (
            <button type="button" className="a-btn a-btn--ghost" onClick={() => set("area")(areaMatch.slug)}>
              {areaMatch.name} has an area page: file it there
            </button>
          ) : null}
        </div>
        <Text label="Landmark" placeholder="e.g. Near Sector 62 metro" {...bind("landmark")} />
        <Text label="Pincode" inputMode="numeric" maxLength={6} {...bind("pincode")} />
        <Text label="Full address (for the team; not shown on the site)" wide {...bind("address")} />
        <Text label="Latitude (team only)" inputMode="decimal" hint="The public map shows the area centre, never this point." {...bind("lat")} />
        <Text label="Longitude (team only)" inputMode="decimal" {...bind("lng")} />
      </Section>

      <Section title="3. Size" description={show.coveredArea ? "Give the plot area, the built-up area, or both. At least one is needed." : "The plot area is needed."}>
        <Text label="Plot area" inputMode="decimal" {...bind("plotArea")} />
        <Choice label="Plot area unit" options={values(AREA_UNITS)} {...bind("plotAreaUnit")} />
        {show.coveredArea ? (
          <>
            <Text label="Covered / built-up area" inputMode="decimal" {...bind("coveredArea")} />
            <Choice label="Covered area unit" options={values(AREA_UNITS)} {...bind("coveredAreaUnit")} />
          </>
        ) : null}
      </Section>

      <Section title="4. Price" description={preleased ? "The asking price, and the lease the buyer takes over." : rent ? "The monthly rent, the rate per sq ft, or both." : "Leave the price empty to show 'Price on request'."}>
        {rent ? (
          <>
            <Text label="Rent per month (₹)" inputMode="numeric" placeholder="e.g. 600000" hint={inWords(form.rentMonthly)} {...bind("rentMonthly")} />
            <Text label="Rent per sq ft per month (₹)" inputMode="decimal" placeholder="e.g. 30" hint={rentRateLabel(form.rentPerSqft) ? `= ${rentRateLabel(form.rentPerSqft)}` : "How industrial and warehouse space is usually quoted."} {...bind("rentPerSqft")} />
            <Text label="Security deposit (₹)" inputMode="numeric" hint={inWords(form.securityDeposit)} {...bind("securityDeposit")} />
          </>
        ) : (
          <Text label="Asking price (₹)" inputMode="numeric" placeholder="e.g. 120000000" hint={inWords(form.price)} {...bind("price")} />
        )}
        {preleased ? (
          <>
            <Text label="Rent the tenant pays per month (₹)" inputMode="numeric" placeholder="e.g. 800000" hint={inWords(form.tenantRentMonthly)} {...bind("tenantRentMonthly")} />
            <Text label="Tenant (optional)" placeholder="e.g. A listed IT company, or the tenant's name" hint="Shown on the listing." maxLength={120} {...bind("tenantName")} />
            <Text label="Lease term" placeholder="e.g. 9 years, 3-year lock-in" maxLength={120} {...bind("leaseTerm")} />
            <Text label="Rent escalation" placeholder="e.g. 15% every 3 years" maxLength={120} {...bind("rentEscalation")} />
            <p className="a-filed a-field--wide">
              <span>Rental yield</span> <strong>{rentalYield ? `${rentalYield}% a year` : "shown once the price and the rent are filled in"}</strong>
            </p>
          </>
        ) : null}
        {show.maintenance ? <Text label="Maintenance per month (₹)" inputMode="numeric" hint={inWords(form.maintenanceMonthly)} {...bind("maintenanceMonthly")} /> : null}
        <Text label="Price note" placeholder="e.g. GST extra" maxLength={160} {...bind("priceNote")} />
        <Check label={rent ? "Rent is negotiable" : "Price is negotiable"} checked={form.priceNegotiable} onChange={set("priceNegotiable")} />
      </Section>

      {unitDetails ? (
        <Section title={home ? "Home details" : "Unit details"} description="All optional. A fact left empty is simply not shown on the listing.">
          {show.rooms ? (
            <>
              <Text label="Bedrooms" inputMode="numeric" hint="0 for a studio. Sets the “3 BHK” label." {...bind("bedrooms")} />
              <Text label="Bathrooms" inputMode="numeric" {...bind("bathrooms")} />
              <Text label="Balconies" inputMode="numeric" {...bind("balconies")} />
              <Text label="Configuration label (optional)" placeholder="e.g. 3 BHK + study" {...bind("configuration")} />
            </>
          ) : null}
          {show.furnishing ? <Choice label="Furnishing" options={values(FURNISHINGS)} {...bind("furnishing")} /> : null}
          {show.facing ? <Choice label={plot ? "Plot facing" : "Facing"} options={[{ value: "", label: "Not known" }, ...values(FACINGS)]} {...bind("facing")} /> : null}
          {show.floors ? (
            <>
              <Text label="Floor number" inputMode="numeric" hint="0 = ground floor" {...bind("floorNumber")} />
              <Text label="Total floors" inputMode="numeric" {...bind("totalFloors")} />
            </>
          ) : null}
          {show.parking ? (
            <>
              <Text label="Covered parking" inputMode="numeric" {...bind("parkingCovered")} />
              <Text label="Open parking" inputMode="numeric" {...bind("parkingOpen")} />
            </>
          ) : null}
        </Section>
      ) : null}

      <Section title="Building and papers" description="All optional. Fill in what you have confirmed; the listing shows only what is filled in.">
        <Choice label="Possession" options={values(POSSESSION_STATUSES)} {...bind("possession")} />
        {form.possession === "under_construction" ? <Text label="Possession date" placeholder="e.g. Dec 2027" {...bind("possessionDate")} /> : null}
        {show.buildingAge ? <Text label="Building age (years)" inputMode="numeric" {...bind("buildingAgeYears")} /> : null}
        {show.power ? <Text label="Power load (kVA)" inputMode="numeric" {...bind("powerLoadKva")} /> : null}
        {show.floorHeight ? <Text label="Floor height (m)" inputMode="decimal" {...bind("floorHeightM")} /> : null}
        {show.loadingDock ? <Text label="Loading dock" placeholder="e.g. Yes, 2 bays" {...bind("loadingDock")} /> : null}
        {show.fireNoc ? (
          <Choice
            label="Fire NOC"
            options={[
              { value: "unknown", label: "Not confirmed" },
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
            {...bind("fireNoc")}
          />
        ) : null}
        {show.roadWidth ? <Text label="Approach road width (m)" inputMode="decimal" {...bind("roadWidthM")} /> : null}
        <Choice label="Ownership" options={values(OWNERSHIPS)} {...bind("ownership")} />
        <Choice label="Authority" options={[{ value: "", label: "Not known" }, ...values(AUTHORITIES)]} {...bind("authority")} />
        <Text label="Leasehold years left" inputMode="numeric" {...bind("leaseholdYearsLeft")} />
        <Text label="Transfer charges (estimate)" placeholder="From the authority schedule" {...bind("transferCharges")} />
        {show.rera ? <Text label="RERA number (if registered)" {...bind("reraNumber")} /> : null}
        {show.project ? <Text label="Linked project (optional)" hint="The slug of a project on this site, e.g. godrej-reserve-kandivali." {...bind("projectSlug")} /> : null}
        <Text label="Date verified" type="date" hint="The day the team visited and checked the property. Shown on the listing as 'Verified'. Leave empty until it has been checked." {...bind("dateVerified")} />
      </Section>

      <Section title="Photos and description">
        <ImageList label="Photos" hint="The first photo is the cover image. A listing can go live without photos and shows 'Photos on request'. Uploads go to your image storage (Amazon S3 when it is set up)." captionLabel="What the photo shows" items={form.photos} onChange={set("photos")} />
        <Area label="Description (optional)" hint="Separate paragraphs with an empty line. Start a line with ## for a sub-heading, or with - for a list item." rows={8} {...bind("description")} />
        <Text label="Video link (YouTube, optional)" wide placeholder="https://www.youtube.com/watch?v=…" {...bind("video")} />
        {show.brochure ? <ImageInput label="Brochure (PDF, optional)" accept="application/pdf" {...bind("brochure")} /> : null}
      </Section>

      <Section title="Amenities and tags" description="Optional.">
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

      <div className="a-savebar">
        <div className="a-savebar__status" aria-live="polite">
          {state.error ? (
            <span className="a-error" role="alert">
              {state.error}
            </span>
          ) : state.saved ? (
            <span className="a-ok">{state.saved}</span>
          ) : dirty ? (
            <span>Unsaved changes</span>
          ) : (
            <span>No changes</span>
          )}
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
