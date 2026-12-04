import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { AREAS } from "@/data/content/areas";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getProject } from "@/lib/projects";

export const metadata = { title: "Edit project" };

export default async function EditProject({ params, searchParams }) {
  const { slug } = await params;
  const session = await requireAdminPage(`/admin/projects/${slug}`);
  const project = await getProject(slug, { includeHidden: true });
  if (!project) notFound();
  const created = (await searchParams).created;
  return (
    <AdminShell active="projects" title={project.name} description={`Last changed ${formatDate(project.updatedAt)}`} email={session.email}>
      {created ? <p className="a-alert a-alert--ok">Project created. It is live at /projects/{project.slug}{project.published === false ? " once you publish it" : ""}.</p> : null}
      <ProjectEditor key={project.slug} project={project} areas={AREAS.map(({ slug: value, name, city }) => ({ slug: value, name, city }))} />
    </AdminShell>
  );
}
