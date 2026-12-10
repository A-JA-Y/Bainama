import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCheck, Handshake, MapPin, ShieldCheck } from "lucide-react";
import AskBar from "@/components/search/AskBar";
import Carousel from "@/components/site/Carousel";
import Img from "@/components/site/Img";
import ListingCard from "@/components/site/ListingCard";
import PhotoCredit from "@/components/site/PhotoCredit";
import ProjectCard from "@/components/site/ProjectCard";
import { AREAS } from "@/data/content/areas";
import { GUIDES } from "@/data/content/guides";
import { placePhoto } from "@/data/content/photos";
import { UPCOMING_STATUSES, developersFrom } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { getPublicListings } from "@/lib/listings";
import { cityLinks } from "@/lib/nav";
import { getProjects } from "@/lib/projects";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { areaItems } from "@/lib/site-plan";

const TITLE = "Property in Noida & Greater Noida: new projects, verified";
const ASK_EXAMPLES = ["Noida mein 3 BHK, 3 crore tak", "Villa in Bengaluru", "Ready to move flats in Mumbai"];

const REASONS = [
  { icon: ShieldCheck, title: "RERA first", text: "Every project shows its registration number, or says plainly that registration is pending." },
  { icon: CalendarCheck, title: "Dated prices", text: "Prices carry the date they were checked, so you know how fresh they are." },
  { icon: BadgeCheck, title: "Verified listings", text: "Commercial and industrial listings are inspected before they go live, and removed once let or sold." },
  { icon: Handshake, title: "Start to finish", text: "Site visits, paperwork checks and loan support until the sale deed is signed." },
];

export const metadata = {
  title: { absolute: `${TITLE} | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DEFAULT_DESCRIPTION, url: "/", type: "website", siteName: SITE_NAME, locale: "en_IN" },
};

export default async function HomePage() {
  const [projects, listings] = await Promise.all([getProjects(), getPublicListings()]);
  const hero = placePhoto("greater-noida-panorama");
  const featured = projects.filter((project) => project.featured);
  const upcoming = projects.filter((project) => UPCOMING_STATUSES.includes(project.status) && !project.featured);
  const developers = developersFrom(projects);
  const cities = cityLinks(projects);
  const liveListings = listings.filter((listing) => listing.status === "live").slice(0, 4);
  const homesImage = (projects.find((project) => project.slug === "prestige-sector-150-noida") || featured[0] || projects[0])?.images.hero;
  const expertise = [
    { href: "/homes", title: "Flats & homes", text: "New launches and ready homes, with RERA numbers", image: homesImage, photo: null },
    { href: "/commercial-property", title: "Commercial", text: "Offices, coworking, shops and pre-leased units", photo: placePhoto("sector-62-offices") },
    { href: "/factories", title: "Factories", text: "Industrial sheds and plants for rent and sale", photo: placePhoto("industrial-shed") },
    { href: "/warehouses", title: "Warehouses", text: "Storage and logistics space near the expressways", photo: placePhoto("logistics-warehouse") },
  ];
  const areas = AREAS.map((area) => {
    const items = areaItems(area.slug, { projects, listings });
    return { ...area, count: items.projects.length + items.listings.length };
  })
    .sort((a, b) => b.count - a.count || b.volume - a.volume)
    .slice(0, 5);
  // Every figure is counted from the catalogue, so the numbers stay true as it changes.
  const stats = [
    { value: projects.length, label: projects.length === 1 ? "project listed" : "projects listed" },
    { value: developers.length, label: developers.length === 1 ? "developer" : "developers" },
    { value: new Set(projects.map((project) => project.city).filter(Boolean)).size, label: "cities covered" },
    { value: projects.filter((project) => Array.isArray(project.rera) && project.rera.some((entry) => entry?.number)).length, label: "with a RERA number shown" },
  ];

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero__media">
          <Img src={hero.src} alt="Panoramic view of Greater Noida" fill sizes="100vw" quality={60} preload />
          <PhotoCredit photo={hero} className="home-hero__credit" />
        </div>
        <div className="container">
          <div className="hero-card">
            <h1 id="home-title">Property in Noida &amp; Greater Noida, verified on the ground</h1>
            <p className="hero-card__lede">
              {plural(projects.length, "project")} from {plural(developers.length, "developer")}, each with its RERA status and the date its
              price was checked, plus an advisor to arrange the site visit. Ask for what you need in English, Hindi or Hinglish.
            </p>
            <AskBar id="hero-q" tone="dark" examples={ASK_EXAMPLES} />
            <p className="hero-card__subhead">Explore by location</p>
            <div className="location-grid">
              {cities.slice(0, 8).map((city) => (
                <Link key={city.href} className="location-tile" href={city.href}>
                  <MapPin size={18} aria-hidden="true" />
                  <span className="location-tile__name">{city.label}</span>
                  <small>{plural(city.count, "project")}</small>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--soft" aria-labelledby="expertise-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="expertise-title">What we help you find</h2>
              <p>From a first home to a warehouse lease, across residential, commercial and industrial property.</p>
            </div>
          </div>
          <div className="expertise-grid">
            {expertise.map((item) => (
              <div key={item.href} className="expertise-card">
                <Img src={item.photo?.src || item.image} alt="" fill sizes="(max-width: 560px) 92vw, (max-width: 1000px) 46vw, 300px" quality={60} />
                <div className="expertise-card__body">
                  <div>
                    <h3>
                      <Link href={item.href} className="expertise-card__link">
                        {item.title}
                      </Link>
                    </h3>
                    <p>{item.text}</p>
                  </div>
                  <span className="expertise-card__go" aria-hidden="true">
                    <ArrowRight size={20} />
                  </span>
                </div>
                {item.photo ? <PhotoCredit photo={item.photo} className="photo-credit--top" /> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {featured.length ? (
        <section className="section" aria-labelledby="featured-title">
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
            <Carousel label="Featured projects">
              {featured.map((project, index) => (
                <ProjectCard key={project.slug} project={project} eager={index < 3} />
              ))}
            </Carousel>
          </div>
        </section>
      ) : null}

      <section className="section section--dark trust" aria-labelledby="why-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="why-title">Why buy with Bainama</h2>
              <p>For a home, an office or a factory in Noida and Greater Noida, you get facts you can check and one person accountable for them.</p>
            </div>
          </div>
          <div className="trust__grid">
            <div className="trust__story">
              <h3>
                The <span className="accent">Bainama</span> promise
              </h3>
              <p>
                A bainama is the sale deed that makes a purchase final. We named the company after it because that is where our job ends:
                with the right papers signed for the right property. Until then we check the RERA registration, tell you how old a price
                is, and visit before we list.
              </p>
              <blockquote>&ldquo;We only list what we have checked, and we put a date on everything we say.&rdquo;</blockquote>
              <Link className="btn btn--outline" href="/how-we-verify">
                How we verify <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <ul className="trust__reasons">
              {REASONS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="trust__reason">
                  <span className="trust__icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <dl className="trust__stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {upcoming.length ? (
        <section className="section" aria-labelledby="upcoming-title">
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
            <Carousel label="New launches">
              {upcoming.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </Carousel>
          </div>
        </section>
      ) : null}

      <section className="section section--soft" aria-labelledby="areas-title">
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
          <ul className="area-strip">
            {areas.map((area) => (
              <li key={area.slug}>
                <Link href={`/areas/${area.slug}`} className="area-tile">
                  <span className="area-tile__pin" aria-hidden="true">
                    <MapPin size={20} />
                  </span>
                  <strong>{area.name}</strong>
                  <span className="area-tile__city">{area.city}</span>
                  <span className="area-tile__count">
                    {area.count ? `${area.count} on Bainama` : "Area guide"} <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {liveListings.length ? (
        <section className="section" aria-labelledby="listings-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="listings-title">Recently verified listings</h2>
                <p>Offices, factories, warehouses and plots our team has inspected.</p>
              </div>
            </div>
            <div className="listing-grid">
              {liveListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="developers-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="developers-title">Developers on Bainama</h2>
              <p>Projects from {plural(developers.length, "developer")}, from national names to regional specialists.</p>
            </div>
            <Link className="text-link" href="/developers">
              All developers <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="dev-strip">
            {developers.slice(0, 12).map((developer) => (
              <Link key={developer.slug} href={`/developers/${developer.slug}`} className="dev-tile">
                <span className="dev-tile__mark" aria-hidden="true">
                  {developer.name.charAt(0)}
                </span>
                <span className="dev-tile__text">
                  <strong>{developer.name}</strong>
                  <span className="dev-tile__meta">
                    {plural(developer.projects.length, "project")} · {developer.cities.join(", ")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft" aria-labelledby="guides-title">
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
          <div className="tile-grid tile-grid--3">
            {GUIDES.map((guide) => (
              <Link key={guide.slug} href={`/guides/${guide.slug}`} className="tile">
                <h3>{guide.title}</h3>
                <p>{guide.answer.slice(0, 150).replace(/\s+\S*$/, "")}…</p>
                <span className="tile__foot">
                  Read the guide <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
