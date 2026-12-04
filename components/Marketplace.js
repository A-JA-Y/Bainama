"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PropertyCard from "@/components/PropertyCard";

export default function Marketplace({ properties }) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const locations = useMemo(
    () => [...new Set(properties.map((property) => property.location))].sort(),
    [properties],
  );
  const filteredProperties = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return properties.filter((property) => {
      const matchesQuery =
        !normalizedQuery ||
        `${property.name} ${property.location} ${property.website}`.toLowerCase().includes(normalizedQuery);
      return (
        matchesQuery &&
        (!location || property.location === location) &&
        (!featuredOnly || property.status === "Featured")
      );
    });
  }, [featuredOnly, location, properties, query]);

  function searchProjects(event) {
    event.preventDefault();
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Bainama home">
          <span className="brand-mark">b</span>Bainama
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#projects">Explore homes</a>
          <a href="#why-bainama">Why Bainama</a>
        </nav>
        <div className="header-actions">
          <a className="header-phone" href="#projects">Find your next home</a>
          <Link className="button button--small" href="/admin">Admin login</Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <p className="eyebrow">A better way to find home</p>
            <h1>Find a place<br />to call yours.</h1>
            <p className="hero-copy">
              Explore thoughtfully selected homes and new projects from developers across India.
            </p>
            <form className="search-panel" onSubmit={searchProjects}>
              <div className="search-control">
                <label htmlFor="project-search">What are you looking for?</label>
                <input
                  id="project-search"
                  placeholder="Project or city"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="search-control">
                <label htmlFor="location-search">Location</label>
                <select
                  id="location-search"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                >
                  <option value="">All locations</option>
                  {locations.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <button className="button" type="submit">Explore homes <span aria-hidden="true">→</span></button>
            </form>
          </div>
        </section>

        <section className="section" id="projects">
          <div className="section-heading">
            <div>
              <p className="eyebrow" style={{ color: "var(--green)" }}>Find your fit</p>
              <h2>Explore our properties</h2>
              <p>Discover projects and connect directly with their official websites.</p>
            </div>
            <span className="text-link">{filteredProperties.length} properties</span>
          </div>
          <div className="category-row" aria-label="Project filters">
            <button
              className={`category-pill${!featuredOnly ? " is-active" : ""}`}
              onClick={() => setFeaturedOnly(false)}
              type="button"
            >
              All projects
            </button>
            <button
              className={`category-pill${featuredOnly ? " is-active" : ""}`}
              onClick={() => setFeaturedOnly(true)}
              type="button"
            >
              Featured
            </button>
            {location && (
              <button className="category-pill" onClick={() => setLocation("")} type="button">
                Clear location
              </button>
            )}
          </div>
          <div className="property-grid">
            {filteredProperties.length ? (
              filteredProperties.map((property) => <PropertyCard key={property.slug} property={property} />)
            ) : (
              <div className="empty-results">
                <strong>No projects found</strong>
                <p>Try a different project name or location.</p>
              </div>
            )}
          </div>
        </section>

        <section className="section--muted" id="why-bainama">
          <div className="section-inner section">
            <div className="section-heading">
              <div>
                <p className="eyebrow" style={{ color: "var(--green)" }}>A little more clarity</p>
                <h2>Make your next move with confidence</h2>
                <p>Everything you need to start exploring, all in one place.</p>
              </div>
            </div>
            <div className="trust-strip">
              <div className="trust-item">
                <span className="trust-icon" aria-hidden="true">⌕</span>
                <div><strong>Easy discovery</strong><p>Search projects by name and location, then compare at your pace.</p></div>
              </div>
              <div className="trust-item">
                <span className="trust-icon" aria-hidden="true">↗</span>
                <div><strong>Official project links</strong><p>Go straight to the developer’s project website for current details.</p></div>
              </div>
              <div className="trust-item">
                <span className="trust-icon" aria-hidden="true">⌂</span>
                <div><strong>One useful starting point</strong><p>Browse a growing selection of residential projects across India.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="cta-panel">
            <div>
              <h2>Your next chapter starts here.</h2>
              <p>Browse homes, explore project details, and find the right fit.</p>
            </div>
            <a className="button" href="#projects">Explore properties <span aria-hidden="true">→</span></a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} Bainama. Explore your next home.</span>
          <div className="footer-links">
            <a href="#projects">Properties</a>
            <Link href="/admin">Admin</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
