import Link from "next/link";
import { CheckCircle2, Circle, Plus } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { sourceLabel, statusLabel } from "@/components/admin/leadLabels";
import { requireAdminPage } from "@/lib/auth";
import { getLeads } from "@/lib/leads";
import { getAllListings } from "@/lib/listings";
import { getAllProjects } from "@/lib/projects";
import { getSettings, setupChecklist } from "@/lib/settings";
import { buildSitePlan } from "@/lib/site-plan";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const session = await requireAdminPage("/admin");
  const [projects, listings, leads, settings] = await Promise.all([getAllProjects(), getAllListings(), getLeads(), getSettings()]);
  const checklist = setupChecklist(settings);
  const live = listings.filter((listing) => listing.status === "live");
  const newLeads = leads.filter((lead) => lead.status === "new");
  const plan = buildSitePlan({ projects: projects.filter((project) => project.published !== false), listings: live });
  const waiting = plan.filter((row) => row.gate && !row.status.met);

  return (
    <AdminShell
      active="dashboard"
      title="Dashboard"
      email={session.email}
      actions={
        <>
          <Link className="a-btn a-btn--ghost" href="/admin/listings/new">
            <Plus size={16} aria-hidden="true" /> New listing
          </Link>
          <Link className="a-btn a-btn--primary" href="/admin/projects/new">
            <Plus size={16} aria-hidden="true" /> New project
          </Link>
        </>
      }
    >
      <div className="a-stats">
        <Link href="/admin/leads" className="a-stat">
          <strong>{newLeads.length}</strong>
          <span>New enquiries</span>
        </Link>
        <Link href="/admin/projects" className="a-stat">
          <strong>{projects.length}</strong>
          <span>Projects</span>
          <small>{projects.filter((project) => project.published === false).length} hidden</small>
        </Link>
        <Link href="/admin/listings" className="a-stat">
          <strong>{live.length}</strong>
          <span>Live listings</span>
          <small>{listings.length - live.length} leased or sold</small>
        </Link>
        <Link href="/admin/site-plan" className="a-stat">
          <strong>{waiting.length}</strong>
          <span>Pages waiting on a gate</span>
        </Link>
      </div>

      <div className="a-columns">
        <section className="a-card">
          <header className="a-card__head">
            <h2>Before launch</h2>
            <p>These details are blank until you add them, so the site never shows a made-up phone number, RERA number or advisor.</p>
          </header>
          <ul className="a-checklist">
            {checklist.map((item) => (
              <li key={item.label} className={item.done ? "is-done" : ""}>
                {item.done ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
          <Link className="a-btn a-btn--ghost" href="/admin/settings">
            Open settings
          </Link>
        </section>

        <section className="a-card">
          <header className="a-card__head">
            <h2>Latest enquiries</h2>
          </header>
          {leads.length ? (
            <ul className="a-mini">
              {leads.slice(0, 6).map((lead) => (
                <li key={lead.id}>
                  <span className={`a-pill a-pill--${lead.status}`}>{statusLabel(lead.status)}</span>
                  <span className="a-mini__who">
                    <strong>{lead.name}</strong>
                    <span className="a-muted">{lead.projectName || sourceLabel(lead.source)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="a-muted">No enquiries yet.</p>
          )}
          <Link className="a-btn a-btn--ghost" href="/admin/leads">
            All enquiries
          </Link>
        </section>
      </div>
    </AdminShell>
  );
}
