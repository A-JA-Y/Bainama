import Link from "next/link";
import { ChevronDown, Phone, Search } from "lucide-react";
import Logo from "@/components/site/Logo";
import MobileNav from "@/components/site/MobileNav";
import ShortlistLink from "@/components/site/ShortlistLink";
import { buildNav } from "@/lib/nav";

export default function Header({ settings, projects }) {
  const nav = buildNav(projects);
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo />
        <nav className="main-nav" aria-label="Main">
          <ul className="main-nav__list">
            {nav.map((item) =>
              item.href ? (
                <li key={item.label} className="main-nav__item">
                  <Link href={item.href} className="main-nav__link">
                    {item.label}
                  </Link>
                </li>
              ) : (
                <li key={item.label} className="main-nav__item">
                  <Link href={item.groups[0].links[0]?.href || "/"} className="main-nav__link">
                    {item.label}
                    <ChevronDown className="main-nav__caret" aria-hidden="true" />
                  </Link>
                  <div
                    className={`main-nav__panel${item.wide ? " main-nav__panel--wide" : ""}${item.alignRight ? " main-nav__panel--right" : ""}`}
                  >
                    {item.groups.map((group) => (
                      <div key={group.title || item.label} className="main-nav__group">
                        {group.title ? <p className="main-nav__group-title">{group.title}</p> : null}
                        {group.links.map((link) => (
                          <Link key={link.href} href={link.href}>
                            {link.label}
                            {link.note ? <small>{link.note}</small> : null}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="header-actions">
          <Link href="/search" className="icon-btn" aria-label="Search property" title="Search property">
            <Search size={20} aria-hidden="true" />
          </Link>
          <ShortlistLink />
          {settings.phone ? (
            <a className="btn btn--phone" href={`tel:${settings.phone}`}>
              <Phone size={17} aria-hidden="true" />
              <span>{settings.phone}</span>
            </a>
          ) : null}
          <Link className="btn btn--gold btn--cta-wide" href="/contact">
            Talk to an advisor
          </Link>
          <MobileNav nav={nav} phone={settings.phone} />
        </div>
      </div>
    </header>
  );
}
