// Metadata and structured data helpers (Organization, RealEstateAgent, BreadcrumbList only,
// as the site plan asks; no review or rating markup).

export const SITE_NAME = "Bainama";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://bainama.in").replace(/\/+$/, "");
export const DEFAULT_DESCRIPTION =
  "Property in Noida and Greater Noida: new projects, flats, commercial property, factories, warehouses and plots, with RERA numbers, dated prices and a verified date on the listings we have inspected.";

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Standard page metadata. `path` is the clean canonical path: filter
 * parameters are never part of the canonical URL.
 */
export function pageMetadata({ title, description, path, image, robots, type = "website" }) {
  const images = image ? [{ url: image }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots,
    openGraph: { title, description, url: path, siteName: SITE_NAME, type, images, locale: "en_IN" },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}

export function organizationJsonLd(settings) {
  const sameAs = Object.values(settings.social || {}).filter(Boolean);
  const agent = {
    "@type": "RealEstateAgent",
    "@id": `${SITE_URL}/#agent`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/icon.svg"),
    image: absoluteUrl("/icon.svg"),
    description: DEFAULT_DESCRIPTION,
    areaServed: ["Noida", "Greater Noida", "Yamuna Expressway"].map((name) => ({ "@type": "City", name })),
  };
  if (settings.phone) agent.telephone = settings.phone;
  if (settings.email) agent.email = settings.email;
  if (settings.address) agent.address = { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "IN" };
  if (sameAs.length) agent.sameAs = sameAs;
  if (settings.reraAgentNumber) {
    agent.identifier = { "@type": "PropertyValue", propertyID: "UP RERA agent registration", value: settings.reraAgentNumber };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absoluteUrl("/icon.svg"),
        ...(sameAs.length ? { sameAs } : {}),
      },
      agent,
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, publisher: { "@id": `${SITE_URL}/#organization` } },
    ],
  };
}

/** items: [{ name, path }] in order from Home. */
export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  };
}

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLdString(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
