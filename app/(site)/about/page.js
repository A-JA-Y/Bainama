import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import Img from "@/components/site/Img";
import PageHero from "@/components/site/PageHero";
import { placePhoto } from "@/data/content/photos";
import { developersFrom } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

const TITLE = "About Bainama";
const DESCRIPTION =
  "Bainama helps buyers and businesses find property in Noida, Greater Noida and on the Yamuna Expressway: factories, warehouses, offices, plots and new residential projects. Each page shows what we have checked, and when.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/about" });

export default async function AboutPage() {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  const developers = developersFrom(projects);
  return (
    <>
      <PageHero crumbs={[{ name: "About", path: "/about" }]} title={TITLE} lede={DESCRIPTION} photo={placePhoto("greater-noida-panorama")} />
      <section className="section section--tight">
        <div className="container content-grid">
          <div className="prose">
            <h2 style={{ marginTop: 0 }}>Why “Bainama”</h2>
            <p>
              A bainama is the sale deed: the registered document that makes a property purchase final. We named the company after it because
              that is the point our work leads to. Everything before it, from the first shortlist to the site visit and the paperwork checks, is
              there so that the right deed gets signed for the right property.
            </p>
            <h2>What we do</h2>
            <p>
              We work where we can see property for ourselves: Noida, Greater Noida and the Yamuna Expressway. For businesses we find factories,
              industrial sheds, warehouses, offices, shops and plots, for sale or for rent, and record the facts that decide a deal: covered and
              plot area, power load, floor height, the authority that leased the land, the years left on the lease, transfer charges and the
              fire NOC.
            </p>
            <p>
              For home buyers and investors we list new projects from {plural(developers.length, "developer")}, with the RERA registration, the
              developer&apos;s published price and the date we recorded it. Most are in the Noida region; we also list a small number of projects in
              other cities that we can sell.
            </p>
            <h2>How we work</h2>
            <ul>
              <li>One advisor stays with you from the first call to the registry.</li>
              <li>A commercial listing carries the date we inspected it in person. One without that date has not been visited yet.</li>
              <li>Prices carry the date they were recorded; we do not estimate prices a developer has not published.</li>
              <li>Leased and sold property is marked for 30 days, then taken down.</li>
            </ul>
            <p>
              <Link href="/how-we-verify">Read how we verify listings and projects</Link>.
            </p>

            {settings.advisors.length ? (
              <>
                <h2>Our advisors</h2>
                <div className="advisor-grid">
                  {settings.advisors.map((advisor) => (
                    <article key={advisor.name} className="advisor">
                      {advisor.photo ? <Img src={advisor.photo} alt={advisor.name} width={96} height={96} className="advisor__photo" quality={75} /> : null}
                      <div>
                        <h3>{advisor.name}</h3>
                        {advisor.role ? <p className="advisor__role">{advisor.role}</p> : null}
                        {advisor.areas ? <p className="small muted">Areas: {advisor.areas}</p> : null}
                        {advisor.bio ? <p>{advisor.bio}</p> : null}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : null}

            {settings.reraAgentNumber ? (
              <>
                <h2>Registration</h2>
                <p>
                  Bainama is registered as a real estate agent with UP RERA, registration number <strong>{settings.reraAgentNumber}</strong>.
                </p>
              </>
            ) : null}
          </div>
          <aside className="content-grid__aside">
            <div className="card card--tint">
              <h2>Talk to us</h2>
              <p className="muted small" style={{ margin: "6px 0 14px" }}>
                Tell us what you are looking for, or list a property with us.
              </p>
              <div className="stack">
                {settings.phone ? (
                  <a className="btn btn--outline btn--block" href={`tel:${settings.phone}`}>
                    <Phone size={16} aria-hidden="true" /> {settings.phone}
                  </a>
                ) : null}
                <Link className="btn btn--gold btn--block" href="/contact">
                  Contact us <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link className="btn btn--outline btn--block" href="/list-your-property">
                  List your property
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
