import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import { pageMetadata } from "@/lib/seo";

const TITLE = "How we verify property on Bainama";
const DESCRIPTION =
  "What Bainama checks and how each check shows on a page: site visits and the verified date for commercial property, RERA numbers and dated prices for new projects, and what happens when a property is leased or sold.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/how-we-verify" });

export default function HowWeVerifyPage() {
  return (
    <>
      <PageHero crumbs={[{ name: "How we verify", path: "/how-we-verify" }]} title={TITLE} lede={DESCRIPTION} />
      <section className="section section--tight">
        <div className="container content-grid">
          <div className="prose">
            <h2 style={{ marginTop: 0 }}>Commercial listings: verified at a site visit</h2>
            <p>
              When our team visits a factory, warehouse, shed, office, shop or plot, we record the facts buyers and tenants ask about first.
              The listing then shows the date of that visit as “verified”.
            </p>
            <ol className="steps">
              <li>Property type, deal (sale, rent or pre-leased) and the exact area or sector.</li>
              <li>Plot area and covered area in square metres.</li>
              <li>Building age, sanctioned power load (kVA), floor height and loading docks.</li>
              <li>The authority that leased the land (Noida, GNIDA or YEIDA) and the years left on the lease.</li>
              <li>An estimate of the authority&apos;s transfer charges, and whether the building has a fire NOC.</li>
              <li>The asking price or rent, and our own photographs of the property.</li>
            </ol>
            <p>
              A listing with no verified date has not been visited by our team yet. Its details and photographs are as we received them, so
              confirm them at your own site visit before you decide.
            </p>
            <p>
              When a property is leased or sold we mark it on its page straight away. The page stays up for 30 days so that anyone who saved it can
              see what happened, and then it is removed and redirects to the area page, where you can see what is still available.
            </p>

            <h2>New projects: registration and dated prices</h2>
            <ul>
              <li>
                <strong>RERA:</strong> we show the registration number exactly as issued, with a link and QR code to the state RERA portal so you
                can check it yourself. If a project is not yet registered, we say so.
              </li>
              <li>
                <strong>Prices:</strong> we show the price the developer has published and the date we recorded it. We do not estimate prices that a
                developer has not published; those show as “on request”.
              </li>
              <li>
                <strong>Pictures:</strong> project images are supplied by developers for marketing. They are artist&apos;s impressions or
                representative pictures, and we label them as such.
              </li>
              <li>
                <strong>Site visits:</strong> when our team has visited a project, its page says when.
              </li>
            </ul>

            <h2>What we will not do</h2>
            <ul>
              <li>Publish reviews or ratings we cannot attribute to a real buyer.</li>
              <li>Change a page&apos;s “updated” date unless the facts on it changed.</li>
              <li>Keep a property online after it has been leased or sold beyond the 30-day notice period.</li>
            </ul>

            <h2>Spotted a mistake?</h2>
            <p>
              Tell us through the <Link href="/contact">contact page</Link> and we will check it and correct the page. Before you pay any money,
              confirm the details with the developer or owner and with the relevant authority.
            </p>
          </div>
          <aside className="content-grid__aside">
            <div className="card card--cream">
              <h2>Check a RERA number yourself</h2>
              <p className="small" style={{ margin: "8px 0 12px" }}>
                Our step-by-step guide shows how to look up a project on the UP RERA portal and what to look for in the record.
              </p>
              <Link className="text-link" href="/guides/check-up-rera">
                How to check a UP RERA number
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
