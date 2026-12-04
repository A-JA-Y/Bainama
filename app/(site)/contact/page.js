import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import LeadForm from "@/components/site/LeadForm";
import PageHero from "@/components/site/PageHero";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

const TITLE = "Contact Bainama";
const DESCRIPTION = "Talk to a Bainama advisor about property in Noida, Greater Noida and on the Yamuna Expressway, or ask us to call you back.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/contact" });

export default async function ContactPage() {
  const settings = await getSettings();
  const hasDetails = settings.phone || settings.whatsapp || settings.email || settings.address;
  return (
    <>
      <PageHero crumbs={[{ name: "Contact", path: "/contact" }]} title={TITLE} lede="Tell us what you are looking for. An advisor will call you back." />
      <section className="section section--tight">
        <div className="container content-grid">
          <div className="card">
            <h2>Send us a message</h2>
            <p className="muted small" style={{ margin: "6px 0 16px" }}>
              Property type, area, size and budget help us come back with the right options.
            </p>
            <LeadForm source="contact" submitLabel="Send message" messageLabel="How can we help?" messagePlaceholder="e.g. 1,500 sq m warehouse to rent near Kasna, from March" />
          </div>
          <aside className="content-grid__aside">
            <div className="card card--cream">
              <h2>What happens next</h2>
              <ol className="steps steps--compact">
                <li>An advisor calls you back, usually the same working day.</li>
                <li>We send verified options with RERA numbers, dated prices or our own site-visit facts.</li>
                <li>We arrange visits and help with the papers, through to registry or the lease deed.</li>
              </ol>
              <p className="muted small" style={{ marginTop: 14 }}>
                Own a factory, warehouse, office or plot? <Link href="/list-your-property">List your property</Link>.
              </p>
            </div>
            {hasDetails ? (
              <div className="card card--tint contact-details">
                <h2>Reach us directly</h2>
                <ul>
                  {settings.phone ? (
                    <li>
                      <Phone size={18} aria-hidden="true" />
                      <a href={`tel:${settings.phone}`}>{settings.phone}</a>
                    </li>
                  ) : null}
                  {settings.whatsapp ? (
                    <li>
                      <MessageCircle size={18} aria-hidden="true" />
                      <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                        WhatsApp {settings.whatsapp}
                      </a>
                    </li>
                  ) : null}
                  {settings.email ? (
                    <li>
                      <Mail size={18} aria-hidden="true" />
                      <a href={`mailto:${settings.email}`}>{settings.email}</a>
                    </li>
                  ) : null}
                  {settings.address ? (
                    <li>
                      <MapPin size={18} aria-hidden="true" />
                      <span style={{ whiteSpace: "pre-line" }}>{settings.address}</span>
                    </li>
                  ) : null}
                  {settings.officeHours ? (
                    <li>
                      <Clock size={18} aria-hidden="true" />
                      <span>{settings.officeHours}</span>
                    </li>
                  ) : null}
                </ul>
              </div>
            ) : null}
            {settings.mapQuery ? (
              <iframe
                className="contact-map"
                title="Bainama office on Google Maps"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : null}
          </aside>
        </div>
      </section>
    </>
  );
}
