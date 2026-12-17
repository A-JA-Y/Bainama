import LeadForm from "@/components/site/LeadForm";
import PageHero from "@/components/site/PageHero";
import { LISTING_CITIES, LISTING_DEALS, LISTING_TYPES } from "@/lib/listing-schema";
import { pageMetadata } from "@/lib/seo";

const TITLE = "List your property with Bainama";
const DESCRIPTION =
  "Owners of factories, warehouses, sheds, offices, shops and plots in Noida, Greater Noida and on the Yamuna Expressway: tell us about your property and we will arrange a visit.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/list-your-property" });

const DETAIL_FIELDS = ["propertyType", "deal", "city", "locality", "plotAreaSqm", "coveredAreaSqm", "expectedPrice"];

export default function ListYourPropertyPage() {
  return (
    <>
      <PageHero crumbs={[{ name: "List your property", path: "/list-your-property" }]} title={TITLE} lede={DESCRIPTION} />
      <section className="section section--tight">
        <div className="container content-grid">
          <div className="card">
            <h2>Tell us about the property</h2>
            <p className="muted small" style={{ margin: "6px 0 16px" }}>
              We will call you to arrange a visit. Once our team has seen the property and recorded its details, the listing shows the date we verified it.
            </p>
            <LeadForm
              source="list-property"
              submitLabel="Send property details"
              messageLabel="Anything else? (optional)"
              messagePlaceholder="Power load, floor height, lease years left, availability date…"
              successText="Thank you. An advisor will call you to arrange a visit."
              detailFields={DETAIL_FIELDS}
            >
              <div className="field-row">
                <div className="field">
                  <label htmlFor="lp-type">Property type</label>
                  <select id="lp-type" name="propertyType" defaultValue="">
                    <option value="">Choose…</option>
                    {LISTING_TYPES.map((type) => (
                      <option key={type.value} value={type.label}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="lp-deal">I want to</label>
                  <select id="lp-deal" name="deal" defaultValue="">
                    <option value="">Choose…</option>
                    {LISTING_DEALS.map((deal) => (
                      <option key={deal.value} value={deal.label}>
                        {deal.value === "sale" ? "Sell" : deal.value === "rent" ? "Rent it out" : "Sell with a tenant (pre-leased)"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="lp-city">City</label>
                  <select id="lp-city" name="city" defaultValue="">
                    <option value="">Choose…</option>
                    {LISTING_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="lp-locality">Sector or area</label>
                  <input id="lp-locality" name="locality" maxLength={120} placeholder="e.g. Ecotech 3" />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="lp-plot">Plot area (sq m)</label>
                  <input id="lp-plot" name="plotAreaSqm" inputMode="decimal" maxLength={12} />
                </div>
                <div className="field">
                  <label htmlFor="lp-covered">Covered area (sq m)</label>
                  <input id="lp-covered" name="coveredAreaSqm" inputMode="decimal" maxLength={12} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="lp-price">Expected price or monthly rent</label>
                <input id="lp-price" name="expectedPrice" maxLength={60} placeholder="e.g. ₹12 Cr, or ₹6 lakh a month" />
              </div>
            </LeadForm>
          </div>
          <aside className="content-grid__aside">
            <div className="card card--cream">
              <h2>What happens next</h2>
              <ol className="steps" style={{ marginTop: 12 }}>
                <li>An advisor calls you to understand the property and your terms.</li>
                <li>We visit, take our own photos and record the details buyers ask for.</li>
                <li>We bring you enquiries and arrange visits for serious buyers or tenants.</li>
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
