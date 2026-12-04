"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { STATUS_LABELS, detailEntry, sourceLabel, statusLabel } from "@/components/admin/leadLabels";

function when(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

function LeadRow({ lead, onChanged, onDeleted }) {
  const [open, setOpen] = useState(lead.status === "new");
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes || "");
  const [state, setState] = useState({ busy: false, message: "" });

  async function save() {
    setState({ busy: true, message: "" });
    const response = await fetch(`/api/admin/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    }).catch(() => null);
    const result = (await response?.json().catch(() => ({}))) || {};
    if (!response?.ok) return setState({ busy: false, message: result.error || "Could not save." });
    setState({ busy: false, message: "Saved" });
    onChanged(result.lead);
  }

  async function remove() {
    if (!window.confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`)) return;
    setState({ busy: true, message: "" });
    const response = await fetch(`/api/admin/leads/${lead.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) return setState({ busy: false, message: "Could not delete." });
    onDeleted(lead.id);
  }

  const about = lead.projectName || (lead.listingId ? `Listing #${lead.listingId}` : "");
  const whatsapp = lead.phone.replace(/\D/g, "");
  return (
    <li className={`a-lead a-lead--${lead.status}`}>
      <button type="button" className="a-lead__summary" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className={`a-pill a-pill--${lead.status}`}>{statusLabel(lead.status)}</span>
        <strong>{lead.name}</strong>
        <span>{lead.phone}</span>
        <span className="a-muted">
          {sourceLabel(lead.source)}
          {about ? `: ${about}` : ""}
        </span>
        <span className="a-muted a-lead__date">{when(lead.createdAt)}</span>
      </button>
      {open ? (
        <div className="a-lead__body">
          <div className="a-row">
            <a className="a-btn a-btn--ghost" href={`tel:${lead.phone}`}>
              <Phone size={15} aria-hidden="true" /> Call
            </a>
            <a className="a-btn a-btn--ghost" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={15} aria-hidden="true" /> WhatsApp
            </a>
            {lead.email ? (
              <a className="a-btn a-btn--ghost" href={`mailto:${lead.email}`}>
                <Mail size={15} aria-hidden="true" /> {lead.email}
              </a>
            ) : null}
          </div>
          {lead.message ? <p className="a-lead__message">{lead.message}</p> : null}
          {lead.details ? (
            <dl className="a-dl">
              {Object.entries(lead.details).map(([key, value]) => {
                const [label, text] = detailEntry(key, value);
                return (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>{text}</dd>
                  </div>
                );
              })}
            </dl>
          ) : null}
          <p className="a-muted a-small">Sent from {lead.page || "the website"}</p>
          <div className="a-grid">
            <div className="a-field">
              <label htmlFor={`status-${lead.id}`}>Status</label>
              <select id={`status-${lead.id}`} value={status} onChange={(event) => setStatus(event.target.value)}>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="a-field a-field--wide">
              <label htmlFor={`notes-${lead.id}`}>Notes</label>
              <textarea id={`notes-${lead.id}`} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </div>
          </div>
          <div className="a-row">
            <button type="button" className="a-btn a-btn--primary" onClick={save} disabled={state.busy}>
              Save
            </button>
            <button type="button" className="a-btn a-btn--danger" onClick={remove} disabled={state.busy}>
              <Trash2 size={15} aria-hidden="true" /> Delete
            </button>
            {state.message ? <span className="a-muted">{state.message}</span> : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}

export default function LeadsTable({ leads: initialLeads }) {
  const router = useRouter();
  const [leads, setLeads] = useState(initialLeads);
  const [filter, setFilter] = useState({ status: "open", query: "" });
  const shown = useMemo(() => {
    const query = filter.query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (filter.status === "open" && ["closed", "spam"].includes(lead.status)) return false;
      if (!["open", "all"].includes(filter.status) && lead.status !== filter.status) return false;
      if (!query) return true;
      return [lead.name, lead.phone, lead.email, lead.message, lead.projectName, lead.source, sourceLabel(lead.source)].join(" ").toLowerCase().includes(query);
    });
  }, [leads, filter]);

  return (
    <>
      <div className="a-toolbar">
        <select value={filter.status} onChange={(event) => setFilter({ ...filter, status: event.target.value })} aria-label="Show">
          <option value="open">Open enquiries</option>
          <option value="all">All enquiries</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input type="search" placeholder="Search name, phone, project…" value={filter.query} onChange={(event) => setFilter({ ...filter, query: event.target.value })} aria-label="Search enquiries" />
        <a className="a-btn a-btn--ghost" href="/api/admin/leads/export" download>
          <Download size={15} aria-hidden="true" /> Export CSV
        </a>
      </div>
      {shown.length ? (
        <ul className="a-leads">
          {shown.map((lead) => (
            <LeadRow
              key={lead.id}
              lead={lead}
              onChanged={(updated) => {
                setLeads((current) => current.map((item) => (item.id === updated.id ? updated : item)));
                router.refresh();
              }}
              onDeleted={(id) => {
                setLeads((current) => current.filter((item) => item.id !== id));
                router.refresh();
              }}
            />
          ))}
        </ul>
      ) : (
        <p className="a-empty">{leads.length ? "No enquiries match." : "No enquiries yet. Forms on the site send them here."}</p>
      )}
    </>
  );
}
