import Link from "next/link";
import { Headset, Phone, Search } from "lucide-react";
import Logo from "@/components/site/Logo";
import NavDrawer from "@/components/site/NavDrawer";
import ShortlistLink from "@/components/site/ShortlistLink";
import { buildNav } from "@/lib/nav";

/**
 * The navy bar. It is the same at every width: menu button and logo on the left,
 * search, shortlist and an advisor on the right. Wide screens add two worded links.
 */
export default function Header({ settings, projects }) {
  const nav = buildNav(projects);
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <div className="header-group header-group--left">
          <NavDrawer nav={nav} phone={settings.phone} />
          <Logo light />
        </div>
        <div className="header-group header-group--right">
          <Link className="header-cta" href="/list-your-property">
            List your property
          </Link>
          {settings.phone ? (
            <a className="header-phone" href={`tel:${settings.phone}`}>
              <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
              {settings.phone}
            </a>
          ) : null}
          <Link href="/search" className="icon-btn" aria-label="Search property" title="Search property">
            <Search size={22} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <ShortlistLink />
          <Link href="/contact" className="header-profile" aria-label="Talk to an advisor" title="Talk to an advisor">
            <span>
              <Headset size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
