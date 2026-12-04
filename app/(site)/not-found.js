import Link from "next/link";

export default function SiteNotFound() {
  return (
    <section className="not-found">
      <div className="container">
        <p className="eyebrow">Error 404</p>
        <h1>We could not find that page</h1>
        <p>The page may have moved, or the property may no longer be available. These pages are a good place to start:</p>
        <div className="chip-row" style={{ justifyContent: "center" }}>
          <Link className="chip" href="/projects">
            New projects
          </Link>
          <Link className="chip" href="/commercial-property">
            Commercial property
          </Link>
          <Link className="chip" href="/factories">
            Factories
          </Link>
          <Link className="chip" href="/warehouses">
            Warehouses
          </Link>
          <Link className="chip" href="/areas">
            Areas
          </Link>
          <Link className="chip" href="/contact">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
