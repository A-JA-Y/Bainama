import AdminShell from "@/components/admin/AdminShell";
import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdminPage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Settings" };

export default async function AdminSettings() {
  const session = await requireAdminPage("/admin/settings");
  return (
    <AdminShell active="settings" title="Settings" description="Business details used across the site." email={session.email}>
      <SettingsForm settings={await getSettings()} />
    </AdminShell>
  );
}
