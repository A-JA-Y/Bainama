import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/site/Logo";
import { FOOTER_COLUMNS } from "@/lib/nav";

const SOCIAL_LABELS = { instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube", x: "X (Twitter)" };

export default function Footer({ settings }) {
  const social = Object.entries(settings.social || {}).filter(([, url]) => url);
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <section className="cta-band" aria-labelledby="footer-cta-title">
          <h2 id="footer-cta-title">Ready to find the right property?</h2>
          <p>
            Tell us what you need. An advisor who knows the area will send verified options, the papers to check and a site-visit plan,
            from the first call to possession.
          </p>
          <div className="cta-band__actions">
            <Link className="btn btn--ghost-light btn--lg" href="/projects">
              View projects
            </Link>
            <Link className="btn btn--ghost-light btn--lg" href="/contact">
              Get in touch <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <div className="footer-card">
          <Logo />
          <p className="footer-card__motto">
            New projects across India, and homes, offices, factories and plots in Noida and Greater Noida, verified on the ground: RERA
            numbers checked, prices dated, listings visited.
          </p>
          <div className="footer-inner">
            <div>
              <div className="footer-contact">
                {settings.address ? (
                  <span className="footer-pill footer-pill--block">
                    <MapPin size={16} aria-hidden="true" />
                    <span style={{ whiteSpace: "pre-line" }}>{settings.address}</span>
                  </span>
                ) : null}
                {settings.phone ? (
                  <a className="footer-pill" href={`tel:${settings.phone}`}>
                    <Phone size={16} aria-hidden="true" /> {settings.phone}
                  </a>
                ) : null}
                {settings.email ? (
                  <a className="footer-pill" href={`mailto:${settings.email}`}>
                    <Mail size={16} aria-hidden="true" /> {settings.email}
                  </a>
                ) : null}
                {!settings.phone && !settings.email ? (
                  <Link className="footer-pill" href="/contact">
                    <Mail size={16} aria-hidden="true" /> Send us a message
                  </Link>
                ) : null}
              </div>
              {settings.officeHours ? <p className="small muted footer-hours">Office hours: {settings.officeHours}</p> : null}
              {social.length ? (
                <div className="footer-follow">
                  <p>Follow us</p>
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
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="footer-col">
                <h2>{column.title}</h2>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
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
