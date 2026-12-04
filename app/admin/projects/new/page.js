import AdminShell from "@/components/admin/AdminShell";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { AREAS } from "@/data/content/areas";
import { requireAdminPage } from "@/lib/auth";

export const metadata = { title: "New project" };

export default async function NewProject() {
  const session = await requireAdminPage("/admin/projects/new");
  return (
    <AdminShell active="projects" title="New project" description="Only add projects Bainama can sell. Fill in what the developer has published; leave the rest empty." email={session.email}>
      <ProjectEditor project={null} areas={AREAS.map(({ slug, name, city }) => ({ slug, name, city }))} />
    </AdminShell>
  );
}
