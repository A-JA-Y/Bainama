import "server-only";
import { randomUUID } from "node:crypto";
import { readCollection, updateCollection } from "@/lib/store";
import { email, oneOf, phone, str, text } from "@/lib/validation";

export const LEAD_SOURCES = ["project", "callback", "brochure", "listing", "contact", "list-property", "hub", "area"];
export const LEAD_STATUSES = ["new", "contacted", "site-visit", "closed", "spam"];

export async function getLeads() {
  return (await readCollection("leads", [])).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function normalizeLead(input) {
  if (!input || typeof input !== "object") return { error: "Please fill in the form." };
  const name = str(input.name, 80);
  const contactPhone = phone(`${str(input.countryCode, 5) || ""}${str(input.phone, 20)}`) || phone(input.phone);
  const contactEmail = email(input.email);
  const errors = {};
  if (!name) errors.name = "Please enter your name.";
  if (!contactPhone) errors.phone = "Please enter a valid phone number.";
  if (input.email && !contactEmail) errors.email = "Please enter a valid email address or leave it empty.";
  if (!input.consent) errors.consent = "Please agree so that we can contact you.";
  if (Object.keys(errors).length) return { error: "Please check the highlighted fields.", errors };

  return {
    lead: {
      id: randomUUID(),
      name,
      phone: contactPhone,
      email: contactEmail,
      message: text(input.message, 1500),
      source: oneOf(input.source, LEAD_SOURCES, "contact"),
      projectSlug: str(input.projectSlug, 100),
      projectName: str(input.projectName, 140),
      listingId: str(input.listingId, 20),
      page: str(input.page, 200),
      // Extra structured fields from "List your property".
      details: input.details && typeof input.details === "object"
        ? Object.fromEntries(Object.entries(input.details).slice(0, 20).map(([key, value]) => [str(key, 40), str(value, 300)]))
        : undefined,
      status: "new",
      notes: "",
      createdAt: new Date().toISOString(),
    },
  };
}

export async function addLead(lead) {
  return updateCollection("leads", [], (leads) => ({ value: [lead, ...leads].slice(0, 20000), result: lead }));
}

export async function updateLead(id, input) {
  return updateCollection("leads", [], (leads) => {
    const index = leads.findIndex((lead) => lead.id === id);
    if (index === -1) return { value: leads, result: { error: "Lead not found.", status: 404 } };
    const next = [...leads];
    next[index] = {
      ...leads[index],
      status: oneOf(input.status, LEAD_STATUSES, leads[index].status),
      notes: input.notes === undefined ? leads[index].notes : text(input.notes, 2000),
      updatedAt: new Date().toISOString(),
    };
    return { value: next, result: { lead: next[index] } };
  });
}

export async function deleteLead(id) {
  return updateCollection("leads", [], (leads) => {
    const next = leads.filter((lead) => lead.id !== id);
    if (next.length === leads.length) return { value: leads, result: { error: "Lead not found.", status: 404 } };
    return { value: next, result: { ok: true } };
  });
}
