import AdminShell from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth";
import { formatNumber } from "@/lib/format";
import { getLiveListings } from "@/lib/listings";
import { getProjects } from "@/lib/projects";
import { buildSitePlan } from "@/lib/site-plan";

export const metadata = { title: "Site plan" };

export default async function AdminSitePlan() {
  const session = await requireAdminPage("/admin/site-plan");
  const [projects, listings] = await Promise.all([getProjects(), getLiveListings()]);
  const rows = buildSitePlan({ projects, listings });
  const live = rows.filter((row) => row.status.met).length;
  return (
    <AdminShell
      active="site-plan"
      title="Site plan"
      description={`${live} of ${rows.length} planned pages are live. "Gates, not dates": a page is indexed only once its gate is met; until then it is noindex and left out of the sitemap.`}
      email={session.email}
    >
      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th scope="col">Page</th>
              <th scope="col">Keyword</th>
              <th scope="col">Searches / mo</th>
              <th scope="col">When</th>
              <th scope="col">Gate</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.path}-${row.name}`} className={row.status.met ? "" : "is-waiting"}>
                <th scope="row">
                  {row.status.met ? (
                    <a href={row.path} target="_blank" rel="noopener">
                      {row.name}
                    </a>
                  ) : (
                    row.name
                  )}
                  <span className="a-sub">
                    {row.group} · <code>{row.path}</code>
                  </span>
                </th>
                <td>{row.keyword || "—"}</td>
                <td>{row.volume ? formatNumber(row.volume) : "—"}</td>
                <td>{row.when}</td>
                <td>{row.gate === "listings3" ? "3+ live items" : row.gate === "plots" ? "Sells plots" : row.gate === "sells" ? "Bainama sells it" : "—"}</td>
                <td>
                  <span className={`a-pill a-pill--${row.status.met ? "contacted" : "new"}`}>{row.status.met ? "Live" : "Waiting"}</span>
                  {row.status.note && row.status.note !== "Live" ? <span className="a-sub">{row.status.note}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
