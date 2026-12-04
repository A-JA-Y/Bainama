"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import { Area, Choice, ImageList, Section, Text, getIn, setIn } from "@/components/admin/fields";
import { AUTHORITIES, LISTING_CITIES, LISTING_DEALS, LISTING_STATUSES, LISTING_TYPES, listingPath } from "@/lib/listing-schema";

const today = () => new Date().toISOString().slice(0, 10);

const BLANK = {
  type: "factory",
  deal: "sale",
  status: "live",
  title: "",
  city: "Noida",
  area: "",
  locality: "",
  address: "",
  plotAreaSqm: "",
  coveredAreaSqm: "",
  buildingAgeYears: "",
  powerLoadKva: "",
  floorHeightM: "",
  loadingDock: "",
  authority: "Noida",
  leaseholdYearsLeft: "",
  transferCharges: "",
  fireNoc: "unknown",
  price: "",
  rentMonthly: "",
  priceNote: "",
  description: "",
  photos: [],
  dateVerified: "",
};

const toForm = (listing) => Object.fromEntries(Object.entries({ ...BLANK, ...listing }).map(([key, value]) => [key, value ?? ""]));

export default function ListingEditor({ listing, areas }) {
  const router = useRouter();
  const isNew = !listing;
  const [form, setForm] = useState(() => toForm(listing || { ...BLANK, dateVerified: today() }));
  const [baseline, setBaseline] = useState(form);
  const [state, setState] = useState({ saving: false, error: "", saved: "" });
  const dirty = form !== baseline;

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
        <Choice label="Property type" options={values(LISTING_TYPES)} {...bind("type")} />
        <Choice label="Deal" options={values(LISTING_DEALS)} {...bind("deal")} />
        <Choice label="Status" hint="Leased or sold listings stay up for 30 days with a notice, then redirect to their area." options={values(LISTING_STATUSES)} {...bind("status")} />
        <Text label="Title (optional)" hint="Leave empty for an automatic title, e.g. 'Factory for sale in Ecotech 3'." maxLength={120} {...bind("title")} />
        <Choice label="City" options={LISTING_CITIES} {...bind("city")} />
        <Choice label="Area page" options={areaOptions} {...bind("area")} />
        <Text label="Locality / sector / block" {...bind("locality")} />
        <Text label="Full address (for the team; not shown on the site)" wide {...bind("address")} />
      </Section>

      <Section title="Facts buyers ask for">
        <Text label="Plot area (sq m)" inputMode="decimal" {...bind("plotAreaSqm")} />
        <Text label="Covered area (sq m)" inputMode="decimal" {...bind("coveredAreaSqm")} />
        <Text label="Building age (years)" inputMode="numeric" {...bind("buildingAgeYears")} />
        <Text label="Power load (kVA)" inputMode="numeric" {...bind("powerLoadKva")} />
        <Text label="Floor height (m)" inputMode="decimal" {...bind("floorHeightM")} />
        <Text label="Loading dock" placeholder="e.g. Yes, 2 bays" {...bind("loadingDock")} />
        <Choice label="Authority" options={[{ value: "", label: "Not known" }, ...values(AUTHORITIES)]} {...bind("authority")} />
        <Text label="Leasehold years left" inputMode="numeric" {...bind("leaseholdYearsLeft")} />
        <Text label="Transfer charges (estimate)" placeholder="From the authority schedule" {...bind("transferCharges")} />
        <Choice
          label="Fire NOC"
          options={[
            { value: "unknown", label: "Not confirmed" },
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
          {...bind("fireNoc")}
        />
      </Section>

      <Section title="Price">
        {form.deal === "rent" ? (
          <Text label="Rent per month (₹)" inputMode="numeric" placeholder="e.g. 600000" {...bind("rentMonthly")} />
        ) : (
          <Text label="Price (₹)" inputMode="numeric" placeholder="e.g. 120000000" {...bind("price")} />
        )}
        <Text label="Price note" placeholder="e.g. Negotiable; GST extra" {...bind("priceNote")} />
        <Text label="Date verified" type="date" hint="The date of the site visit; shown on the listing." {...bind("dateVerified")} />
      </Section>

      <Section title="Description and photos">
        <Area label="Description" hint="Separate paragraphs with an empty line." rows={6} {...bind("description")} />
        <ImageList label="Photos" hint="Your own photos from the site visit (8 or more is ideal)." captionLabel="What the photo shows" {...{ items: form.photos, onChange: (value) => setForm((previous) => ({ ...previous, photos: value })) }} />
      </Section>

      <div className="a-savebar">
        <div className="a-savebar__status" aria-live="polite">
          {state.saved ? <span className="a-ok">{state.saved}</span> : dirty ? <span>Unsaved changes</span> : <span className="a-savebar__idle">No changes</span>}
        </div>
        {!isNew ? (
          <>
            <button type="button" className="a-btn a-btn--danger" onClick={remove} disabled={state.saving} title="Delete">
              <Trash2 size={16} aria-hidden="true" /> <span className="a-btn__label">Delete</span>
            </button>
            <Link className="a-btn a-btn--ghost" href={listingPath(listing)} target="_blank" title="View page">
              <ExternalLink size={16} aria-hidden="true" /> <span className="a-btn__label">View page</span>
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
