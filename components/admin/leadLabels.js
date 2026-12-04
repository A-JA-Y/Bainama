// Readable labels for enquiry data stored as code keys. Shared by the leads list and the dashboard.

export const STATUS_LABELS = { new: "New", contacted: "Contacted", "site-visit": "Site visit", closed: "Closed", spam: "Spam" };

const SOURCE_LABELS = {
  project: "Project page",
  brochure: "Brochure request",
  callback: "Call-back request",
  listing: "Listing",
  contact: "Contact page",
  "list-property": "List your property form",
  hub: "Category page",
  area: "Area page",
  commercial: "Commercial enquiry",
};

const DETAIL_LABELS = {
  propertyType: "Property type",
  deal: "Deal",
  city: "City",
  locality: "Locality",
  plotAreaSqm: "Plot area",
  coveredAreaSqm: "Covered area",
  expectedPrice: "Expected price",
};

// Unit suffixes on detail keys, e.g. coveredAreaSqm: 1500 -> "1,500 sq m".
const UNITS = { Sqm: "sq m", Sqft: "sq ft", Kva: "kVA" };

/** "coveredAreaSqm" / "covered_area" / "list-property" -> "Covered area sqm" / "Covered area" / "List property" */
export function humanize(key = "") {
  const words = String(key)
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function sourceLabel(source) {
  return SOURCE_LABELS[source] || humanize(source) || "Website";
}

export const statusLabel = (status) => STATUS_LABELS[status] || humanize(status);

/** [label, value] for one entry of lead.details. */
export function detailEntry(key, value) {
  const unit = Object.keys(UNITS).find((suffix) => key.endsWith(suffix) && key !== suffix);
  const label = DETAIL_LABELS[key] || humanize(unit ? key.slice(0, -unit.length) : key);
  const text = String(value ?? "");
  if (unit && /^\d+(\.\d+)?$/.test(text.replace(/,/g, ""))) {
    return [label, `${Number(text.replace(/,/g, "")).toLocaleString("en-IN")} ${UNITS[unit]}`];
  }
  return [label, text];
}
