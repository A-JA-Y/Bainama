import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  BriefcaseBusiness,
  Building2,
  CalendarCheck,
  Factory,
  HandCoins,
  Handshake,
  KeyRound,
  LandPlot,
  Package,
  ShieldCheck,
  Store,
  Warehouse,
} from "lucide-react";
import AskBar from "@/components/search/AskBar";
import Carousel from "@/components/site/Carousel";
import Img from "@/components/site/Img";
import ListingCard from "@/components/site/ListingCard";
import ProjectCard from "@/components/site/ProjectCard";
import ServiceCard from "@/components/site/ServiceCard";
import { AREAS } from "@/data/content/areas";
import { GUIDES } from "@/data/content/guides";
import { HUBS } from "@/data/content/hubs";
import { SEGMENT_PAGES } from "@/data/content/segments";
import { CITIES, UPCOMING_STATUSES, developersFrom } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { latestMix, segmentModes } from "@/lib/listing-browse";
import { BROWSE_SEGMENTS, listingsAllVerified, segmentLabel, segmentPath, typeLabel } from "@/lib/listing-schema";
import { getPublicListings } from "@/lib/listings";
import { cityLinks } from "@/lib/nav";
import { getProjects } from "@/lib/projects";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { areaItems } from "@/lib/site-plan";

const TITLE = "Property in Noida & Greater Noida: new projects, verified";
const ASK_EXAMPLES = ["Noida mein 3 BHK, 3 crore tak", "Villa in Bengaluru", "Ready to move flats in Mumbai"];

// What this page says about inspecting listings. The "inspected" wording is used only while every listing
// on the site carries the date of our visit (listingsAllVerified). Until then the page says what is true
// of any listing: it shows a verified date once we have inspected it.
const LISTING_PROMISE = {
  inspected: {
    tag: "verified on the ground",
    reason: { title: "Verified listings", text: "Commercial and industrial listings are inspected before they go live, and removed once let or sold." },
    practice: "visit before we list",
    quote: "We only list what we have checked, and we put a date on everything we say.",
  },
  dated: {
    tag: "with every check dated",
    reason: { title: "Verified means visited", text: "A listing shows a verified date once our team has inspected it in person. Let or sold property is taken down." },
    practice: "show which listings we have visited, and when",
    quote: "We tell you what we have checked, and when we checked it.",
  },
};

const reasonsFor = (promise) => [
  { icon: ShieldCheck, title: "RERA first", text: "Every project shows its registration number, or says plainly that registration is pending." },
  { icon: CalendarCheck, title: "Dated prices", text: "Prices carry the date they were checked, so you know how fresh they are." },
  { icon: BadgeCheck, ...promise.reason },
  { icon: Handshake, title: "Start to finish", text: "Site visits, paperwork checks and loan support until the sale deed is signed." },
];

// Links into the hub pages, looked up in the content files so a renamed page cannot leave a dead link here.
const hub = (key) => HUBS.find((item) => item.key === key);
const hubLink = (key, label, icon) => {
  const item = hub(key);
  return item ? { href: item.path, label, icon } : null;
};
const spokeLink = (key, spokeKey, label, icon) => {
  const item = hub(key);
  return item?.spokes.some((spoke) => spoke.key === spokeKey) ? { href: `${item.path}/${spokeKey}`, label, icon } : null;
};

// Links into the listing structure (lib/listing-schema.js): a segment, or one type within it.
const segmentLink = (segment, icon) => ({ href: segmentPath(segment), label: segmentLabel(segment), icon });
const typeLink = (segment, type, icon) => ({ href: segmentPath(segment, { type }), label: typeLabel(type), icon });

// The three cards that sit over the lower edge of the hero.
const TRIO = [
  {
    tone: "mint",
    title: "Homes",
    href: "/homes",
    about: "homes",
    items: [
      spokeLink("homes", "2-bhk-noida", "2 BHK flats", BedDouble),
      spokeLink("homes", "3-bhk-noida", "3 BHK flats", Building2),
      spokeLink("homes", "ready-to-move-noida", "Ready to move", KeyRound),
      hubLink("plots", "Plots", LandPlot),
    ],
  },
  {
    tone: "peach",
    title: "Commercial",
    href: segmentPath("commercial"),
    about: "commercial property",
    items: [typeLink("commercial", "office", BriefcaseBusiness), typeLink("commercial", "retail", Store), typeLink("commercial", "it-ites", Building2), segmentLink("preleased", HandCoins)],
  },
  {
    tone: "cream",
    title: "Industrial",
    href: segmentPath("industrial"),
    about: "industrial property",
    items: [typeLink("industrial", "factory", Factory), segmentLink("warehouse", Warehouse), typeLink("industrial", "industrial-plot", LandPlot), typeLink("industrial", "shed", Package)],
  },
].map((card) => ({ ...card, items: card.items.filter(Boolean) }));

// The order the property types are shown in.
const TYPE_ORDER = ["homes", "commercial-property", "factories", "warehouses", "plots"];

export const metadata = {
  title: { absolute: `${TITLE} | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DEFAULT_DESCRIPTION, url: "/", type: "website", siteName: SITE_NAME, locale: "en_IN" },
};

export default async function HomePage() {
  const [projects, listings] = await Promise.all([getProjects(), getPublicListings()]);
  const featured = projects.filter((project) => project.featured);
  const upcoming = projects.filter((project) => UPCOMING_STATUSES.includes(project.status) && !project.featured);
  const developers = developersFrom(projects);
  const liveListings = latestMix(listings.filter((listing) => listing.status === "live"));
  const promise = LISTING_PROMISE[listingsAllVerified(listings) ? "inspected" : "dated"];
  // Each city is shown with a photo of a project there, a featured one when there is one.
  const cities = cityLinks(projects)
    .slice(0, 8)
    .map((city) => ({
      ...city,
      image: (featured.find((project) => project.city === city.label) || projects.find((project) => project.city === city.label))?.images.hero,
    }));
  const searchCities = CITIES.filter((city) => projects.some((project) => project.city === city.name)).map(({ slug, name }) => ({ slug, name }));
  const types = TYPE_ORDER.map(hub).filter(Boolean);
  const areas = AREAS.map((area) => {
    const items = areaItems(area.slug, { projects, listings });
    return { ...area, count: items.projects.length + items.listings.length };
  })
    .sort((a, b) => b.count - a.count || b.volume - a.volume)
    .slice(0, 6);
  // Every figure is counted from the catalogue, so the numbers stay true as it changes.
  const stats = [
    { value: projects.length, label: projects.length === 1 ? "project listed" : "projects listed" },
    { value: developers.length, label: developers.length === 1 ? "developer" : "developers" },
    { value: new Set(projects.map((project) => project.city).filter(Boolean)).size, label: "cities covered" },
    { value: projects.filter((project) => Array.isArray(project.rera) && project.rera.some((entry) => entry?.number)).length, label: "with a RERA number shown" },
  ];
  const directory = [
    { title: "Projects by city", links: cityLinks(projects).map((city) => ({ href: city.href, label: `Projects in ${city.label}` })) },
    {
      title: "Property types",
      links: types.flatMap((type) => [
        { href: type.path, label: type.title },
        ...type.spokes.map((spoke) => ({ href: `${type.path}/${spoke.key}`, label: spoke.title })),
      ]),
    },
    {
      title: "Commercial and industrial listings",
      links: [
        { href: "/listings", label: "All listings by city and location" },
        ...BROWSE_SEGMENTS.flatMap((segment) =>
          segmentModes(segment).map((mode) => ({
            href: segmentPath(segment.value, { mode: mode.value }),
            label: `${SEGMENT_PAGES[segment.value].title} ${mode.value === "rent" ? "for rent or lease" : "for sale"}`,
          })),
        ),
      ],
    },
    { title: "Areas in Noida and Greater Noida", links: AREAS.map((area) => ({ href: `/areas/${area.slug}`, label: `${area.name}, ${area.city}` })) },
    { title: "Guides for buyers", links: GUIDES.map((guide) => ({ href: `/guides/${guide.slug}`, label: guide.title })) },
  ];

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="container">
          <h1 id="home-title" className="home-hero__title">
            Property in Noida &amp; Greater Noida, <span className="home-hero__tag">{promise.tag}</span>
          </h1>
          <p className="home-hero__lede">
            {plural(projects.length, "project")} from {plural(developers.length, "developer")}, each with its RERA status and the date its
            price was checked.
          </p>
          <AskBar id="hero-q" tone="hero" cities={searchCities} placeholder="Ask in English, Hindi or Hinglish" examples={ASK_EXAMPLES} />
        </div>
      </section>

      <section className="container" aria-label="Browse by kind of property">
        <div className="trio">
          {TRIO.map((card) => (
            <div key={card.title} className={`trio__card trio__card--${card.tone}`}>
              <h2 className="trio__title">{card.title}</h2>
              <ul className="trio__list">
                {card.items.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link href={href}>
                      <span className="trio__icon" aria-hidden="true">
                        <Icon size={24} strokeWidth={1.75} />
                      </span>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link className="trio__more" href={card.href}>
                View all<span className="visually-hidden"> {card.about}</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {cities.length ? (
        <section className="section" aria-labelledby="cities-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="cities-title">Explore by city</h2>
                <p>Projects on Bainama, city by city.</p>
              </div>
            </div>
            <ul className="city-grid">
              {cities.map((city) => (
                <li key={city.href}>
                  <Link href={city.href} className="city-tile">
                    <span className="city-tile__img">
                      {city.image ? <Img src={city.image} alt="" fill sizes="(max-width: 767px) 22vw, 150px" quality={60} /> : null}
                    </span>
                    {city.label}
                    <small>{plural(city.count, "project")}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {featured.length ? (
        <section className="section section--rail section--dark" aria-labelledby="featured-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="featured-title">Featured projects</h2>
                <p>Hand-picked launches in Noida, Greater Noida and on the Yamuna Expressway.</p>
              </div>
              <Link className="text-link" href="/projects">
                View all {projects.length} projects <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <Carousel label="Featured projects" className="carousel--bleed">
              {featured.map((project, index) => (
                <ProjectCard key={project.slug} project={project} eager={index < 2} />
              ))}
            </Carousel>
          </div>
        </section>
      ) : null}

      <section className="section section--rail section--mint" aria-labelledby="types-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="types-title">Browse by property type</h2>
              <p>From a first home to a warehouse lease, across residential, commercial and industrial property.</p>
            </div>
          </div>
          <Carousel label="Property types" className="carousel--bleed">
            {types.map((type) => (
              <ServiceCard
                key={type.key}
                title={type.name}
                text={type.intro}
                rows={type.spokes.map((spoke) => ({ href: `${type.path}/${spoke.key}`, label: spoke.name }))}
                action={{ href: type.path, label: "View all", about: type.name }}
              />
            ))}
          </Carousel>
        </div>
      </section>

      {upcoming.length ? (
        <section className="section section--rail" aria-labelledby="upcoming-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="upcoming-title">New launches &amp; pre-launch</h2>
                <p>Projects taking expressions of interest or recently launched, across India.</p>
              </div>
              <Link className="text-link" href="/projects/upcoming">
                Upcoming projects tracker <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <Carousel label="New launches" className="carousel--bleed">
              {upcoming.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </Carousel>
          </div>
        </section>
      ) : null}

      <section className="section section--rail section--peach" aria-labelledby="areas-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="areas-title">Popular areas</h2>
              <p>What each area is known for, how to reach it and what we have there now.</p>
            </div>
            <Link className="text-link" href="/areas">
              All areas <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <Carousel label="Popular areas" className="carousel--bleed">
            {areas.map((area) => (
              <ServiceCard
                key={area.slug}
                tone="peach"
                meta={area.count ? `${area.city} · ${area.count} on Bainama` : area.city}
                title={area.name}
                text={area.summary}
                rows={(area.knownFor || []).slice(0, 4).map((label) => ({ label }))}
                action={{ href: `/areas/${area.slug}`, label: "View area", about: area.name }}
              />
            ))}
          </Carousel>
        </div>
      </section>

      {liveListings.length ? (
        <section className="section section--rail" aria-labelledby="listings-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="listings-title">Latest listings</h2>
                <p>The newest commercial, industrial, warehouse and preleased property on offer.</p>
              </div>
              <Link className="text-link" href="/listings">
                Browse all listings <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <Carousel label="Latest listings" className="carousel--bleed">
              {liveListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </Carousel>
          </div>
        </section>
      ) : null}

      <section className="section section--rail section--mint" aria-labelledby="guides-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="guides-title">Guides for buyers</h2>
              <p>Plain answers on RERA, leasehold land, authority charges and the Yamuna Expressway, with the official source linked.</p>
            </div>
            <Link className="text-link" href="/guides">
              All guides <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <Carousel label="Guides for buyers" className="carousel--bleed">
            {GUIDES.map((guide) => (
              <ServiceCard
                key={guide.slug}
                title={guide.title}
                text={guide.answer}
                rows={guide.sections.slice(0, 4).map((section) => ({ label: section.heading }))}
                action={{ href: `/guides/${guide.slug}`, label: "Read the guide", about: guide.title }}
              />
            ))}
          </Carousel>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="why-title">Why buy with Bainama</h2>
              <p>For a home, an office or a factory in Noida and Greater Noida, you get facts you can check and one person accountable for them.</p>
            </div>
          </div>
          <div className="trust">
            <article className="service-card service-card--neutral">
              <div className="service-card__top">
                <h3 className="service-card__title">The Bainama promise</h3>
              </div>
              <div className="service-card__body">
                <p>
                  A bainama is the sale deed that makes a purchase final. We named the company after it because that is where our job ends:
                  with the right papers signed for the right property. Until then we check the RERA registration, tell you how old a price
                  is, and {promise.practice}.
                </p>
                <blockquote>&ldquo;{promise.quote}&rdquo;</blockquote>
                <div className="service-card__foot">
                  <Link className="btn-outline-orange" href="/how-we-verify">
                    How we verify
                  </Link>
                </div>
              </div>
            </article>
            <ul className="trust__reasons">
              {reasonsFor(promise).map(({ icon: Icon, title, text }) => (
                <li key={title} className="trust__reason">
                  <span className="trust__icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <dl className="trust-stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {developers.length ? (
        <section className="section section--peach" aria-labelledby="developers-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="developers-title">Developers on Bainama</h2>
                <p>Projects from {plural(developers.length, "developer")}, from national names to regional specialists.</p>
              </div>
              <Link className="btn btn--gold btn--pill" href="/developers">
                All developers <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <ul className="pinboard">
              {developers.slice(0, 12).map((developer) => (
                <li key={developer.slug}>
                  <Link href={`/developers/${developer.slug}`} className="pin-tile">
                    <span className="pin-tile__mark" aria-hidden="true">
                      {developer.name.charAt(0)}
                    </span>
                    {developer.name}
                    <small>{plural(developer.projects.length, "project")}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="directory-title">
        <div className="container">
          <h2 id="directory-title" className="visually-hidden">
            Popular searches
          </h2>
          <div className="link-dir">
            {directory.map((block) => (
              <div key={block.title} className="link-dir__block">
                <h3 className="link-dir__title">{block.title}</h3>
                <ul className="link-dir__links">
                  {block.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} prefetch={false}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
