import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProperties } from "@/lib/properties";

export const dynamic = "force-dynamic";

async function findProperty(slug) {
  const properties = await getProperties();
  return properties.find((property) => property.slug === slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const property = await findProperty(slug);
  return property
    ? {
        title: `${property.name} — Bainama`,
        description: property.description,
      }
    : { title: "Property not found — Bainama" };
}

export default async function PropertyPage({ params }) {
  const { slug } = await params;
  const property = await findProperty(slug);
  if (!property) notFound();

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Bainama home">
          <span className="brand-mark">b</span>Bainama
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/#projects">Explore homes</Link>
          <Link href="/#why-bainama">Why Bainama</Link>
        </nav>
        <div className="header-actions">
          <Link className="button button--small" href={property.website} target="_blank" rel="noreferrer">
            Official website <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>
      <main>
        <section className="detail-hero">
          <div className="detail-hero-inner">
            <div className="breadcrumbs">
              <Link href="/">Home</Link><span>/</span><Link href="/#projects">Properties</Link><span>/</span><span>{property.name}</span>
            </div>
            <div className="detail-title-row">
              <div>
                <h1>{property.name}</h1>
                <p>{property.location} <span aria-hidden="true">·</span> {property.category}</p>
              </div>
              <div className="detail-price">{property.price}</div>
            </div>
          </div>
        </section>
        <section className="section">
          <div className="detail-cover">
            <Image src={property.image} alt={`${property.name} project`} fill sizes="100vw" unoptimized />
            <span className="property-badge">{property.status}</span>
          </div>
          <div className="detail-layout">
            <div className="detail-content">
              <div className="detail-facts">
                <div className="detail-fact"><span>Location</span><strong>{property.location}</strong></div>
                <div className="detail-fact"><span>Category</span><strong>{property.category}</strong></div>
                <div className="detail-fact"><span>Price</span><strong>{property.price}</strong></div>
                <div className="detail-fact"><span>Availability</span><strong>Contact developer</strong></div>
              </div>
              <h2>About this project</h2>
              <p>{property.description}</p>
              <h2>Project highlights</h2>
              <ul className="highlights">
                {property.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
              <h2>Explore with the developer</h2>
              <p>
                Project specifications, availability, pricing, and imagery can change. Visit the official
                project website for the latest information and to contact the developer.
              </p>
              <a className="text-link" href={property.website} target="_blank" rel="noreferrer">
                Visit {new URL(property.website).hostname} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <aside className="inquiry-card">
              <h3>Interested in this project?</h3>
              <p>Get the latest pricing, availability, and project details directly from the developer.</p>
              <a className="button" href={property.website} target="_blank" rel="noreferrer">
                Visit official website <span aria-hidden="true">↗</span>
              </a>
              <p className="notice">Bainama links you directly to the project’s official website.</p>
            </aside>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} Bainama</span>
          <Link href="/#projects">Back to properties</Link>
        </div>
      </footer>
    </>
  );
}
