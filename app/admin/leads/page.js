import AdminShell from "@/components/admin/AdminShell";
import LeadsTable from "@/components/admin/LeadsTable";
import { requireAdminPage } from "@/lib/auth";
import { getLeads } from "@/lib/leads";

export const metadata = { title: "Enquiries" };

export default async function AdminLeads() {
  const session = await requireAdminPage("/admin/leads");
  const leads = await getLeads();
  return (
    <AdminShell active="leads" title="Enquiries" description="Every form on the site sends its enquiry here. Mark each one as you follow up." email={session.email}>
      <LeadsTable leads={leads} />
    </AdminShell>
  );
}
