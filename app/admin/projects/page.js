import Link from "next/link";
import { Plus } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getAllProjects } from "@/lib/projects";

export const metadata = { title: "Projects" };

function one(value) {
  return (Array.isArray(value) ? value[0] : value || "").slice(0, 80);
}

export default async function AdminProjects({ searchParams }) {
  const session = await requireAdminPage("/admin/projects");
  const params = await searchParams;
  const query = one(params.q).toLowerCase();
  const all = await getAllProjects();
  const projects = query
    ? all.filter((project) => [project.name, project.city, project.locality, project.developer?.name].join(" ").toLowerCase().includes(query))
    : all;

  return (
    <AdminShell
      active="projects"
      title="Projects"
      description={`${all.length} projects. Hidden projects keep their data but have no public page.`}
      email={session.email}
      actions={
        <Link className="a-btn a-btn--primary" href="/admin/projects/new">
          <Plus size={16} aria-hidden="true" /> New project
        </Link>
      }
    >
      {one(params.deleted) ? <p className="a-alert a-alert--ok">Project deleted.</p> : null}
      <form className="a-toolbar" action="/admin/projects">
        <input type="search" name="q" defaultValue={query} placeholder="Search name, city, developer…" aria-label="Search projects" />
        <button type="submit" className="a-btn a-btn--ghost">
          Search
        </button>
        {query ? (
          <Link className="a-btn a-btn--ghost" href="/admin/projects">
            Clear
          </Link>
        ) : null}
      </form>
      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col">Location</th>
              <th scope="col">Status</th>
              <th scope="col">Price</th>
              <th scope="col">Updated</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.slug}>
                <th scope="row">
                  <Link href={`/admin/projects/${project.slug}`}>{project.name}</Link>
                  <span className="a-sub">
                    {project.developer?.name}
                    {project.published === false ? <span className="a-pill a-pill--spam">Hidden</span> : null}
                    {project.featured ? <span className="a-pill a-pill--site-visit">Featured</span> : null}
                  </span>
                </th>
                <td>{[project.locality, project.city].filter(Boolean).join(", ")}</td>
                <td>{project.status || "—"}</td>
                <td>{project.price?.display}</td>
                <td>{formatDate(project.updatedAt)}</td>
                <td className="a-actions">
                  <Link href={`/admin/projects/${project.slug}`}>Edit</Link>
                  {project.published !== false ? (
                    <a href={`/projects/${project.slug}`} target="_blank" rel="noopener">
                      View
                    </a>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!projects.length ? <p className="a-empty">No projects match “{query}”.</p> : null}
    </AdminShell>
  );
}
