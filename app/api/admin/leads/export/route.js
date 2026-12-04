import { withAdmin } from "@/lib/admin-api";
import { getLeads } from "@/lib/leads";

const COLUMNS = ["createdAt", "status", "source", "name", "phone", "email", "projectName", "projectSlug", "listingId", "page", "message", "details", "notes"];

function cell(value) {
  let text = value && typeof value === "object" ? Object.entries(value).map(([key, item]) => `${key}: ${item}`).join("; ") : String(value ?? "");
  // Stop spreadsheet apps from treating a cell as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request) {
  return withAdmin(request, async () => {
    const leads = await getLeads();
    const rows = [COLUMNS.join(","), ...leads.map((lead) => COLUMNS.map((column) => cell(lead[column])).join(","))];
    const date = new Date().toISOString().slice(0, 10);
    return new Response(`﻿${rows.join("\r\n")}\r\n`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="bainama-leads-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  });
}
