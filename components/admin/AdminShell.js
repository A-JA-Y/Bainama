import Link from "next/link";
import { Building2, ExternalLink, Factory, Inbox, LayoutDashboard, Map, Settings } from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";
import { LogoMark } from "@/components/site/Logo";

const NAV = [
  { key: "dashboard", href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { key: "projects", href: "/admin/projects", label: "Projects", icon: Building2 },
  { key: "listings", href: "/admin/listings", label: "Listings", icon: Factory },
  { key: "leads", href: "/admin/leads", label: "Enquiries", icon: Inbox },
  { key: "settings", href: "/admin/settings", label: "Settings", icon: Settings },
  { key: "site-plan", href: "/admin/site-plan", label: "Site plan", icon: Map },
];

/** Admin chrome: sidebar navigation and page heading. */
export default function AdminShell({ active, title, description, actions, email, children }) {
  return (
    <div className="a-shell">
      <aside className="a-side">
        <Link href="/admin" className="a-brand">
          <LogoMark className="a-brand__mark" light />
          <span>
            Bainama <small>Admin</small>
          </span>
        </Link>
        <nav className="a-nav" aria-label="Admin">
          {NAV.map(({ key, href, label, icon: Icon }) => (
            <Link key={key} href={href} className={`a-nav__link${active === key ? " is-active" : ""}`} aria-current={active === key ? "page" : undefined}>
              <Icon size={17} aria-hidden="true" /> {label}
            </Link>
          ))}
          <a className="a-nav__link" href="/" target="_blank" rel="noopener">
            <ExternalLink size={17} aria-hidden="true" /> View site
          </a>
          <LogoutButton />
        </nav>
        {email ? (
          <p className="a-side__user">
            Signed in as <span>{email}</span>
          </p>
        ) : null}
      </aside>
      <main className="a-main" id="main">
        <header className="a-head">
          <div>
            <h1>{title}</h1>
            {description ? <p>{description}</p> : null}
          </div>
          {actions ? <div className="a-head__actions">{actions}</div> : null}
        </header>
        {children}
      </main>
    </div>
  );
}
