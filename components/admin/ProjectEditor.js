"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import { Area, Check, Choice, ImageInput, ImageList, Repeater, Section, Text, getIn, lines, setIn } from "@/components/admin/fields";
import { CITIES, PROJECT_CATEGORIES, PROJECT_STATUSES, PROPERTY_TYPES } from "@/lib/catalog";

const BLANK = {
  name: "",
  slug: "",
  published: true,
  featured: false,
  websites: [],
  developer: { name: "", slug: "", about: "", logo: "", stats: [] },
  category: "Residential",
  propertyType: "Apartments",
  typology: [],
  status: "",
  possession: "",
  address: "",
  locality: "",
  city: "",
  state: "",
  area: "",
  price: { display: "", from: null, to: null, perSqft: "", note: "", asOf: "" },
  carpetArea: "",
  landArea: "",
  towers: "",
  units: "",
  floors: "",
  rera: [],
  reraNote: "",
  summary: "",
  description: [],
  highlights: [],
  amenities: [],
  configurations: [],
  paymentPlan: "",
  specifications: [],
  nearby: [],
  faqs: [],
  mapQuery: "",
  geo: null,
  brochureUrl: "",
  visitedOn: "",
  images: { hero: "", heroCaption: "", gallery: [], floorPlans: [], masterPlan: "", locationMap: "" },
};

/** Editable form state: list fields are edited as text. */
function toForm(project) {
  const merged = { ...BLANK, ...project, developer: { ...BLANK.developer, ...project.developer }, price: { ...BLANK.price, ...project.price }, images: { ...BLANK.images, ...project.images } };
  return {
    ...merged,
    websitesText: merged.websites.join("\n"),
    typologyText: merged.typology.join(", "),
    amenitiesText: merged.amenities.join("\n"),
    descriptionText: merged.description.join("\n\n"),
    priceFrom: merged.price.from ?? "",
    priceTo: merged.price.to ?? "",
    geoLat: merged.geo?.lat ?? "",
    geoLng: merged.geo?.lng ?? "",
  };
}

function fromForm(form) {
  const { websitesText, typologyText, amenitiesText, descriptionText, priceFrom, priceTo, geoLat, geoLng, ...rest } = form;
  return {
    ...rest,
    websites: lines(websitesText),
    typology: typologyText.split(",").map((item) => item.trim()).filter(Boolean),
    amenities: lines(amenitiesText),
    description: descriptionText.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean),
    price: { ...rest.price, from: priceFrom === "" ? null : priceFrom, to: priceTo === "" ? null : priceTo },
    geo: String(geoLat).trim() === "" || String(geoLng).trim() === "" ? null : { lat: geoLat, lng: geoLng },
  };
}

export default function ProjectEditor({ project, areas }) {
  const router = useRouter();
  const isNew = !project;
  const initial = useMemo(() => toForm(project || BLANK), [project]);
  const [form, setForm] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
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
  const bindList = (...path) => ({ items: getIn(form, path) || [], onChange: (value) => setForm((previous) => setIn(previous, path, value)) });

  async function save(event) {
    event.preventDefault();
    setState({ saving: true, error: "", saved: "" });
    const response = await fetch(isNew ? "/api/admin/projects" : `/api/admin/projects/${project.slug}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fromForm(form)),
    }).catch(() => null);
    const result = (await response?.json().catch(() => ({}))) || {};
    if (!response?.ok) {
      setState({ saving: false, error: result.error || "Could not save. Check your connection and try again.", saved: "" });
      return;
    }
    if (isNew) {
      router.replace(`/admin/projects/${result.project.slug}?created=1`);
      router.refresh();
      return;
    }
    const next = toForm(result.project);
    setForm(next);
    setBaseline(next);
    setState({ saving: false, error: "", saved: `Saved at ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` });
    // Re-render the server parts (title, banners) and drop a one-off "?created=1" banner.
    router.replace(`/admin/projects/${project.slug}`, { scroll: false });
    router.refresh();
  }

  async function remove() {
    if (!window.confirm(`Delete “${project.name}”? Its page will stop working. This cannot be undone.`)) return;
    setState({ saving: true, error: "", saved: "" });
    const response = await fetch(`/api/admin/projects/${project.slug}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      const result = (await response?.json().catch(() => ({}))) || {};
      setState({ saving: false, error: result.error || "Could not delete the project.", saved: "" });
      return;
    }
    router.replace("/admin/projects?deleted=1");
    router.refresh();
  }

  const statusOptions = [{ value: "", label: "Not stated by the developer" }, ...PROJECT_STATUSES];
  const areaOptions = [{ value: "", label: "None" }, ...areas.map((area) => ({ value: area.slug, label: `${area.name} (${area.city})` }))];

  return (
    <form className="a-editor" onSubmit={save} noValidate>
      {state.error ? (
        <p className="a-alert a-alert--error" role="alert">
          {state.error}
        </p>
      ) : null}

      <Section title="Basics">
        <Text label="Project name" required maxLength={120} {...bind("name")} />
        {isNew ? (
          <Text label="URL slug (optional)" hint="Leave empty to make one from the name, e.g. /projects/godrej-woods. Cannot be changed later." maxLength={100} {...bind("slug")} />
        ) : (
          <div className="a-field">
            <span className="a-label">Page address</span>
            <code className="a-code">/projects/{project.slug}</code>
          </div>
        )}
        <Choice label="Category" options={PROJECT_CATEGORIES} {...bind("category")} />
        <Choice label="Property type" options={PROPERTY_TYPES} {...bind("propertyType")} />
        <Text label="Configurations" hint="Comma separated, e.g. 2 BHK, 3 BHK, 4 BHK" {...bind("typologyText")} />
        <Choice label="Status" options={statusOptions} {...bind("status")} />
        <Text label="Possession" placeholder="e.g. December 2030 (indicative)" {...bind("possession")} />
        <div className="a-field a-field--checks">
          <Check label="Published" hint="Visible on the site" checked={form.published} onChange={(value) => setForm((previous) => ({ ...previous, published: value }))} />
          <Check label="Featured" hint="Shown on the home page" checked={form.featured} onChange={(value) => setForm((previous) => ({ ...previous, featured: value }))} />
        </div>
        <Area label="Short summary" hint="One or two sentences; used in search results and the page intro." rows={3} maxLength={600} {...bind("summary")} />
        <Area label="Official websites" hint="One per line." rows={2} {...bind("websitesText")} />
      </Section>

      <Section title="Location">
        <Text label="Address" wide {...bind("address")} />
        <Text label="Locality / sector" {...bind("locality")} />
        <Text label="City" list="city-options" {...bind("city")} />
        <datalist id="city-options">
          {CITIES.map((city) => (
            <option key={city.slug} value={city.name} />
          ))}
        </datalist>
        <Text label="State" {...bind("state")} />
        <Choice label="Area page" hint="Lists the project on this area page." options={areaOptions} {...bind("area")} />
        <Text label="Google Maps search" hint="What to search on the map, e.g. Sector 150, Noida" wide {...bind("mapQuery")} />
        <Text label="Map pin latitude" hint="Places the project on the search map, e.g. 28.4370. In Google Maps, right-click the spot and copy the two numbers." inputMode="decimal" placeholder="28.4370" {...bind("geoLat")} />
        <Text label="Map pin longitude" hint="e.g. 77.4810. Leave both empty to keep the project off the map." inputMode="decimal" placeholder="77.4810" {...bind("geoLng")} />
        <Repeater label="Location advantages" fields={[{ key: "place", label: "Place" }, { key: "distance", label: "Distance or time" }]} addLabel="Add place" {...bindList("nearby")} />
      </Section>

      <Section title="Price" description="Show the price exactly as the developer publishes it, with the date you recorded it.">
        <Text label="Price shown on the site" placeholder="e.g. ₹2.40 Cr* Onwards" {...bind("price", "display")} />
        <Text label="Starting price in rupees (number)" hint="Used for sorting and the EMI calculator, e.g. 24000000" inputMode="numeric" {...bind("priceFrom")} />
        <Text label="Highest price in rupees (optional)" inputMode="numeric" {...bind("priceTo")} />
        <Text label="Price per sq ft" {...bind("price", "perSqft")} />
        <Text label="Price recorded on" type="date" {...bind("price", "asOf")} />
        <Area label="Price note" rows={2} {...bind("price", "note")} />
        <Repeater
          label="Price list"
          fields={[
            { key: "type", label: "Configuration" },
            { key: "size", label: "Size" },
            { key: "price", label: "Price" },
          ]}
          addLabel="Add row"
          {...bindList("configurations")}
        />
        <Area label="Payment plan" rows={2} {...bind("paymentPlan")} />
      </Section>

      <Section title="Key facts">
        <Text label="Carpet / unit sizes" {...bind("carpetArea")} />
        <Text label="Land area" {...bind("landArea")} />
        <Text label="Towers" {...bind("towers")} />
        <Text label="Homes / units" {...bind("units")} />
        <Text label="Floors" {...bind("floors")} />
        <Text label="We visited on" type="date" hint="Shown on the page once the team has visited." {...bind("visitedOn")} />
      </Section>

      <Section title="RERA">
        <Repeater label="Registration numbers" fields={[{ key: "number", label: "RERA number" }, { key: "authority", label: "Authority, e.g. UP RERA" }]} addLabel="Add RERA number" max={6} {...bindList("rera")} />
        <Area label="RERA note" hint="e.g. 'Registration applied for; number awaited.'" rows={2} {...bind("reraNote")} />
      </Section>

      <Section title="Description and highlights">
        <Area label="Description" hint="Separate paragraphs with an empty line." rows={8} {...bind("descriptionText")} />
        <Repeater label="Why consider investing" fields={[{ key: "title", label: "Title" }, { key: "text", label: "Text", multiline: true }]} addLabel="Add highlight" max={8} {...bindList("highlights")} />
        <Area label="Amenities" hint="One per line." rows={6} {...bind("amenitiesText")} />
        <Repeater label="Specifications" fields={[{ key: "title", label: "Item, e.g. Flooring" }, { key: "text", label: "Specification" }]} addLabel="Add specification" {...bindList("specifications")} />
        <Repeater label="FAQs" fields={[{ key: "q", label: "Question" }, { key: "a", label: "Answer", multiline: true }]} addLabel="Add FAQ" {...bindList("faqs")} />
      </Section>

      <Section title="Developer">
        <Text label="Developer name" {...bind("developer", "name")} />
        <Text label="Developer slug (optional)" hint="Groups projects on /developers/<slug>." {...bind("developer", "slug")} />
        <ImageInput label="Developer logo" {...bind("developer", "logo")} />
        <Area label="About the developer" rows={4} {...bind("developer", "about")} />
        <Repeater label="Track record" hint="Up to four figures as the developer publishes them." fields={[{ key: "value", label: "Figure, e.g. 313" }, { key: "label", label: "Label, e.g. Projects completed" }]} addLabel="Add figure" max={4} {...bindList("developer", "stats")} />
      </Section>

      <Section title="Images" description="Upload JPG, PNG or WebP up to 10 MB; images are resized and converted to WebP.">
        <ImageInput label="Main image (required)" {...bind("images", "hero")} />
        <Text label="Main image caption" hint="e.g. Representative image" wide {...bind("images", "heroCaption")} />
        <ImageList label="Gallery" captionLabel="Description" {...bindList("images", "gallery")} />
        <ImageList label="Floor plans" captionKey="label" captionLabel="Label, e.g. 3 BHK – 1,900 sq ft" max={20} {...bindList("images", "floorPlans")} />
        <ImageInput label="Master plan" {...bind("images", "masterPlan")} />
        <ImageInput label="Location map" {...bind("images", "locationMap")} />
        <ImageInput label="Brochure (PDF) or link" accept="application/pdf" hint="Optional. Shown as a download link." {...bind("brochureUrl")} />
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
            <Link className="a-btn a-btn--ghost" href={`/projects/${project.slug}`} target="_blank">
              <ExternalLink size={16} aria-hidden="true" /> View page
            </Link>
          </>
        ) : null}
        <button type="submit" className="a-btn a-btn--primary" disabled={state.saving}>
          <Save size={16} aria-hidden="true" /> {state.saving ? "Saving…" : isNew ? "Create project" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
