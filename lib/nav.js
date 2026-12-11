// Site navigation built from the content files, so menus follow the site plan.
import { AREAS } from "@/data/content/areas";
import { GUIDES } from "@/data/content/guides";
import { HUBS } from "@/data/content/hubs";
import { CITIES } from "@/lib/catalog";
import { plural } from "@/lib/format";

function hubLinks(key) {
  const hub = HUBS.find((item) => item.key === key);
  if (!hub) return [];
  return [
    { href: hub.path, label: hub.title, note: "Overview" },
    ...hub.spokes.map((spoke) => ({ href: `${hub.path}/${spoke.key}`, label: spoke.name })),
  ];
}

/** Cities that have at least one project, in catalogue order. */
export function cityLinks(projects) {
  return CITIES.filter((city) => projects.some((project) => project.city === city.name)).map((city) => ({
    href: `/projects?city=${city.slug}`,
    label: city.name,
    count: projects.filter((project) => project.city === city.name).length,
  }));
}

export function buildNav(projects = []) {
  return [
    {
      label: "Projects",
      wide: true,
      groups: [
        {
          title: "Projects",
          links: [
            { href: "/projects", label: "All projects", note: plural(projects.length, "project") },
            { href: "/projects/upcoming", label: "Upcoming projects", note: "Pre-launch, EOI and new launches" },
            { href: "/developers", label: "Developers" },
            { href: "/compare", label: "Compare projects", note: "Up to 3 side by side" },
            { href: "/shortlist", label: "Your shortlist" },
          ],
        },
        { title: "By city", links: cityLinks(projects).map((link) => ({ ...link, note: plural(link.count, "project") })) },
      ],
    },
    { label: "Homes", groups: [{ links: hubLinks("homes") }] },
    {
      label: "Commercial",
      groups: [{ links: [...hubLinks("commercial-property"), { href: "/list-your-property", label: "List your property", note: "Owners and landlords" }] }],
    },
    {
      label: "Industrial",
      wide: true,
      groups: [
        { title: "Factories", links: hubLinks("factories") },
        { title: "Warehouses", links: hubLinks("warehouses") },
      ],
    },
    { label: "Plots", groups: [{ links: hubLinks("plots") }] },
    {
      label: "Areas",
      wide: true,
      alignRight: true,
      groups: [
        {
          title: "Noida and Greater Noida",
          links: [
            { href: "/areas", label: "All areas" },
            ...AREAS.map((area) => ({ href: `/areas/${area.slug}`, label: area.name, note: area.city })),
          ],
        },
      ],
    },
    {
      label: "Guides",
      alignRight: true,
      groups: [{ links: [{ href: "/guides", label: "All guides" }, ...GUIDES.map((guide) => ({ href: `/guides/${guide.slug}`, label: guide.title }))] }],
    },
    // A plain link: no menu under it.
    { label: "Map view", href: "/map" },
  ];
}

export const FOOTER_COLUMNS = [
  {
    title: "Property",
    links: [
      { href: "/projects", label: "New projects" },
      { href: "/homes", label: "Flats and homes" },
      { href: "/commercial-property", label: "Commercial property" },
      { href: "/factories", label: "Factories" },
      { href: "/warehouses", label: "Warehouses" },
      { href: "/plots", label: "Plots" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/projects/upcoming", label: "Upcoming projects" },
      { href: "/developers", label: "Developers" },
      { href: "/areas", label: "Areas" },
      { href: "/map", label: "Map view" },
      { href: "/guides", label: "Guides" },
      { href: "/compare", label: "Compare projects" },
      { href: "/shortlist", label: "Shortlist" },
    ],
  },
  {
    title: "Bainama",
    links: [
      { href: "/about", label: "About us" },
      { href: "/how-we-verify", label: "How we verify" },
      { href: "/contact", label: "Contact" },
      { href: "/list-your-property", label: "List your property" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];
