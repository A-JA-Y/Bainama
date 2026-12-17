import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/site/Logo";
import { FOOTER_COLUMNS } from "@/lib/nav";

const SOCIAL_LABELS = { instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube", x: "X (Twitter)" };

function LinkColumn({ column }) {
  return (
    <div>
      <h2 className="footer-title">{column.title}</h2>
      <ul className="footer-links">
        {column.links.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A navy band with the last call to action, then the light grey footer:
 * about and contact on the left (half the width), two link columns, company links.
 */
export default function Footer({ settings }) {
  const social = Object.entries(settings.social || {}).filter(([, url]) => url);
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <section className="cta-band" aria-labelledby="footer-cta-title">
        <div className="container cta-band__inner">
          <div>
            <h2 id="footer-cta-title">Ready to find the right property?</h2>
            <p>
              Tell us what you need. An advisor who knows Noida and Greater Noida will send options that fit, the papers to check and a
              site-visit plan, from the first call to possession.
            </p>
          </div>
          <div className="cta-band__actions">
            <Link className="btn btn--gold btn--pill btn--lg" href="/contact">
              Get in touch <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="btn btn--ghost-light btn--lg" href="/projects">
              View projects
            </Link>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="footer-inner">
          <div className="footer-about">
            <Logo />
            <h2 className="footer-title footer-title--brand">About Bainama</h2>
            <p>Property in Noida and Greater Noida: RERA numbers checked, prices dated, and the date of our visit on every listing we have inspected.</p>
            <ul className="footer-contact">
              {settings.address ? (
                <li>
                  <MapPin size={16} aria-hidden="true" />
                  <span style={{ whiteSpace: "pre-line" }}>{settings.address}</span>
                </li>
              ) : null}
              {settings.phone ? (
                <li>
                  <a href={`tel:${settings.phone}`}>
                    <Phone size={16} aria-hidden="true" /> {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li>
                  <a href={`mailto:${settings.email}`}>
                    <Mail size={16} aria-hidden="true" /> {settings.email}
                  </a>
                </li>
              ) : null}
              {!settings.phone && !settings.email ? (
                <li>
                  <Link href="/contact">
                    <Mail size={16} aria-hidden="true" /> Send us a message
                  </Link>
                </li>
              ) : null}
            </ul>
            {settings.officeHours ? <p className="footer-hours">Office hours: {settings.officeHours}</p> : null}
          </div>

          <div className="footer-cols">
            {FOOTER_COLUMNS.slice(0, 2).map((column) => (
              <LinkColumn key={column.title} column={column} />
            ))}
          </div>

          <div>
            {FOOTER_COLUMNS.slice(2).map((column) => (
              <LinkColumn key={column.title} column={column} />
            ))}
            {social.length ? (
              <div className="footer-follow">
                <h2 className="footer-title">Follow us</h2>
                <ul>
                  {social.map(([key, url]) => (
                    <li key={key}>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {SOCIAL_LABELS[key] || key}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} Bainama.
            {settings.reraAgentNumber ? ` UP RERA agent registration no. ${settings.reraAgentNumber}.` : ""}
          </p>
          <p>Project details and prices are shown as published by developers on the dates stated. Check the RERA registration and the agreement before you pay.</p>
        </div>
      </div>
    </footer>
  );
}
