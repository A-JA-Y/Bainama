import "server-only";
import { cache } from "react";
import { readCollection, updateCollection } from "@/lib/store";
import { email, imageRef, list, phone, str, text, webUrl } from "@/lib/validation";

/**
 * Business details shown across the site. Everything starts empty on purpose:
 * the site never shows a phone number, RERA number or advisor that the team
 * has not entered in Admin → Settings.
 */
export const DEFAULT_SETTINGS = {
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  officeHours: "",
  reraAgentNumber: "",
  mapQuery: "",
  social: { instagram: "", facebook: "", linkedin: "", youtube: "", x: "" },
  advisors: [],
};

export const getSettings = cache(async () => {
  const stored = await readCollection("settings", DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored, social: { ...DEFAULT_SETTINGS.social, ...stored.social } };
});

export function normalizeSettings(input) {
  const social = input.social || {};
  return {
    phone: phone(input.phone),
    whatsapp: phone(input.whatsapp),
    email: email(input.email),
    address: text(input.address, 300),
    officeHours: str(input.officeHours, 120),
    reraAgentNumber: str(input.reraAgentNumber, 60),
    mapQuery: str(input.mapQuery, 200),
    social: Object.fromEntries(
      Object.keys(DEFAULT_SETTINGS.social).map((key) => [key, webUrl(social[key])]),
    ),
    advisors: list(
      input.advisors,
      (item) => {
        const name = str(item?.name, 80);
        if (!name) return null;
        return {
          name,
          role: str(item.role, 80),
          bio: text(item.bio, 800),
          photo: imageRef(item.photo),
          phone: phone(item.phone),
          areas: str(item.areas, 160),
        };
      },
      12,
    ),
  };
}

export async function saveSettings(input) {
  const settings = normalizeSettings(input || {});
  return updateCollection("settings", DEFAULT_SETTINGS, () => ({ value: settings, result: settings }));
}

/** Items the team still needs to fill in before launch (shown on the admin dashboard). */
export function setupChecklist(settings) {
  return [
    { label: "Phone number", done: Boolean(settings.phone) },
    { label: "WhatsApp number", done: Boolean(settings.whatsapp) },
    { label: "Email address", done: Boolean(settings.email) },
    { label: "Office address", done: Boolean(settings.address) },
    { label: "UP RERA agent registration number (footer)", done: Boolean(settings.reraAgentNumber) },
    { label: "Named advisors with bios (bylines and About page)", done: settings.advisors.length > 0 },
  ];
}
