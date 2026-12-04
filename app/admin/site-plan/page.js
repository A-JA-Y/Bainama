import AdminShell from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth";
import { formatNumber } from "@/lib/format";
import { getLiveListings } from "@/lib/listings";
import { getProjects } from "@/lib/projects";
import { buildSitePlan } from "@/lib/site-plan";

export const metadata = { title: "Site plan" };

const GATE_LABELS = { listings3: "3+ live items", plots: "Sells plots", sells: "Bainama sells it" };

// "Days 1-30" -> "Days 1–30" (en dash; the cell is nowrap so the range never splits).
const range = (text = "") => text.replace(/(\d)\s*-\s*(\d)/g, "$1–$2");

/** The note under the status badge. Every ungated row says "No gate"; a met count gate says so instead of "6 of 3". */
function statusNote(row) {
  if (!row.gate) return "No gate";
  if (row.gate === "listings3") return row.status.met ? `Gate met: ${row.items} live` : `${row.items} of 3 live listings/projects`;
  return row.status.note;
}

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
        <table className="a-table a-table--cards">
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
            {rows.map((row) => {
              const note = statusNote(row);
              return (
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
                  <td data-label="Keyword" className={row.keyword ? "" : "is-empty"}>
                    {row.keyword || "—"}
                  </td>
                  <td data-label="Searches / mo" className={row.volume ? "a-nowrap" : "a-nowrap is-empty"}>
                    {row.volume ? formatNumber(row.volume) : "—"}
                  </td>
                  <td data-label="When" className="a-nowrap">
                    {range(row.when)}
                  </td>
                  <td data-label="Gate" className={row.gate ? "a-nowrap" : "a-nowrap is-empty"}>
                    {GATE_LABELS[row.gate] || "—"}
                  </td>
                  <td className="a-plan__status">
                    <span className={`a-pill a-pill--${row.status.met ? "contacted" : "new"}`}>{row.status.met ? "Live" : "Waiting"}</span>
                    {note ? <span className="a-sub">{note}</span> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
