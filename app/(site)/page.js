import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCheck, Handshake, MapPin, Search, ShieldCheck } from "lucide-react";
import Carousel from "@/components/site/Carousel";
import Img from "@/components/site/Img";
import ListingCard from "@/components/site/ListingCard";
import PhotoCredit from "@/components/site/PhotoCredit";
import ProjectCard from "@/components/site/ProjectCard";
import { AREAS } from "@/data/content/areas";
import { GUIDES } from "@/data/content/guides";
import { placePhoto } from "@/data/content/photos";
import { CITIES, UPCOMING_STATUSES, developersFrom } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { getPublicListings } from "@/lib/listings";
import { cityLinks } from "@/lib/nav";
import { getProjects } from "@/lib/projects";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { areaItems } from "@/lib/site-plan";
import { slugify } from "@/lib/format";

const TITLE = "Property in Noida & Greater Noida: new projects, verified";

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
  // Busiest cities first; ties keep catalogue order.
  const cities = cityLinks(projects).sort((a, b) => b.count - a.count);
  const types = [...new Set(projects.map((project) => project.propertyType))].filter(Boolean);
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
              price was checked, plus an advisor to arrange the site visit.
            </p>
            <form className="hero-search" action="/projects" method="get" role="search">
              <div className="hero-search__query">
                <label htmlFor="hero-q">Search</label>
                <input id="hero-q" name="q" type="search" placeholder="Project, developer or locality" />
              </div>
              <div>
                <label htmlFor="hero-city">City</label>
                <select id="hero-city" name="city" defaultValue="">
                  <option value="">All cities</option>
                  {CITIES.filter((city) => cities.some((link) => link.label === city.name)).map((city) => (
                    <option key={city.slug} value={city.slug}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="hero-type">Property type</label>
                <select id="hero-type" name="type" defaultValue="">
                  <option value="">Any type</option>
                  {types.map((type) => (
                    <option key={type} value={slugify(type)}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn--gold btn--lg">
                <Search size={18} aria-hidden="true" /> Search
              </button>
            </form>
            <p className="hero-card__subhead">Explore by location</p>
            <div className="location-grid">
              {cities.slice(0, 8).map((city) => (
                <Link key={city.href} className="location-tile" href={city.href}>
                  <MapPin size={18} aria-hidden="true" />
                  {city.label}
                  <small>{plural(city.count, "project")}</small>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--cream promise" aria-labelledby="promise-title">
        <div className="container">
          <h2 id="promise-title">
            The <span className="accent">Bainama</span> promise
          </h2>
          <p className="promise__text">
            A bainama is the sale deed that makes a purchase final. We named the company after it because that is where our job ends: with
            the right papers signed for the right property. Until then we check the RERA registration, tell you how old a price is, and
            visit before we list.
          </p>
          <div className="chip-row">
            <span className="chip chip--dotted">RERA numbers checked</span>
            <span className="chip chip--dotted">Prices with dates</span>
            <span className="chip chip--dotted">Site visits arranged</span>
            <span className="chip chip--dotted">One advisor, start to finish</span>
          </div>
          <blockquote>&ldquo;We only list what we have checked, and we put a date on everything we say.&rdquo;</blockquote>
          <Link className="chip" href="/how-we-verify">
            How we verify <ArrowRight size={16} aria-hidden="true" />
          </Link>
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
                <Img src={item.photo?.src || item.image} alt="" fill sizes="(max-width: 760px) 92vw, 600px" quality={60} />
                <div className="expertise-card__body">
                  <div>
                    <h3>
                      <Link href={item.href} className="expertise-card__link">
                        {item.title}
                      </Link>
                    </h3>
                    <p>{item.text}</p>
                  </div>
                  <ArrowRight size={26} aria-hidden="true" />
                </div>
                {item.photo ? <PhotoCredit photo={item.photo} className="photo-credit--top" /> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--dark" aria-labelledby="why-title">
        <div className="container why-grid">
          <div>
            <h2 id="why-title">Why buy with Bainama</h2>
            <p className="why-lede">
              For a home, an office or a factory in Noida and Greater Noida, you get facts you can check and one person accountable for them.
            </p>
            <div className="why-features">
              <div className="why-feature">
                <ShieldCheck size={34} aria-hidden="true" />
                <h3>RERA first</h3>
                <p>Every project shows its registration number, or says plainly that registration is pending.</p>
              </div>
              <div className="why-feature">
                <CalendarCheck size={34} aria-hidden="true" />
                <h3>Dated prices</h3>
                <p>Prices carry the date they were checked, so you know how fresh they are.</p>
              </div>
              <div className="why-feature">
                <BadgeCheck size={34} aria-hidden="true" />
                <h3>Verified listings</h3>
                <p>Commercial and industrial listings are inspected before they go live, and removed once let or sold.</p>
              </div>
              <div className="why-feature">
                <Handshake size={34} aria-hidden="true" />
                <h3>Start to finish</h3>
                <p>Site visits, paperwork checks and loan support until the sale deed is signed.</p>
              </div>
            </div>
          </div>
          <div className="why-panel">
            <h3>Popular areas</h3>
            <p className="muted small">What each area is known for, how to reach it and what we have there now.</p>
            <ul className="why-panel__list">
              {areas.map((area) => (
                <li key={area.slug}>
                  <Link href={`/areas/${area.slug}`}>
                    <span>
                      <strong>{area.name}</strong>
                      <span>{area.city}</span>
                    </span>
                    <span>{area.count ? `${area.count} on Bainama` : "Area guide"}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="text-link why-panel__more" href="/areas">
              All areas <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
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

      <section className="section section--soft" aria-labelledby="developers-title">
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
                <strong>{developer.name}</strong>
                <span>
                  {plural(developer.projects.length, "project")} ·{" "}
                  {developer.cities.map((city, index) => (
                    <span key={city} className="nowrap">
                      {city}
                      {index < developer.cities.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="guides-title">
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
          <div className="tile-grid">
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
