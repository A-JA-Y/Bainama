// State RERA portals, used for the "check it yourself" links and QR codes.
const PORTALS = [
  { test: /UP\s*RERA|Uttar Pradesh/i, name: "UP RERA", url: "https://www.up-rera.in/" },
  { test: /Maha\s*RERA|Maharashtra/i, name: "MahaRERA", url: "https://maharera.maharashtra.gov.in/" },
  { test: /Karnataka|K-?RERA/i, name: "Karnataka RERA", url: "https://rera.karnataka.gov.in/" },
  { test: /Telangana|TS\s*RERA|TG\s*RERA/i, name: "Telangana RERA", url: "https://rera.telangana.gov.in/" },
  { test: /West Bengal|WB\s*RERA/i, name: "West Bengal RERA", url: "https://rera.wb.gov.in/" },
  { test: /Himachal|HP\s*RERA/i, name: "HP RERA", url: "https://hprera.nic.in/" },
  { test: /\bH\s*RERA\b|\bHARERA\b|Haryana|Gurugram/i, name: "Haryana RERA", url: "https://haryanarera.gov.in/" },
  { test: /Delhi/i, name: "Delhi RERA", url: "https://rera.delhi.gov.in/" },
  { test: /Uttarakhand|UK\s*RERA/i, name: "Uttarakhand RERA", url: "https://ukrera.uk.gov.in/" },
];

/** The RERA portal for an authority label, falling back to the project's state. */
export function reraPortal(authority, state = "") {
  return PORTALS.find((portal) => portal.test.test(authority || "")) || PORTALS.find((portal) => portal.test.test(state || "")) || null;
}
