"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const PAGE_SIZE = 50;
const STATUS_LABELS = { live: "Live", draft: "Draft", leased: "Leased", sold: "Sold" };
const CHECKS = [
  { value: "", label: "All listings" },
  { value: "no-photos", label: "Without photos" },
  { value: "unverified", label: "Without a verification date" },
  { value: "no-price", label: "Without a price" },
  { value: "featured", label: "Featured" },
];

/**
 * The admin's list of listings: one tab per segment, a search box and two filters.
 * `rows` are prepared on the server (app/admin/listings/page.js); `segments` are [{ value, label }].
 */
export default function ListingsTable({ rows, segments }) {
  const [filter, setFilter] = useState({ segment: "", status: "", check: "", query: "" });
  const [page, setPage] = useState(1);
  const change = (patch) => {
    setFilter((previous) => ({ ...previous, ...patch }));
    setPage(1);
  };

  // Everything but the segment, so each tab can show how many listings it would hold.
  const matching = useMemo(() => {
    const words = filter.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return rows.filter((row) => {
      if (filter.status && row.status !== filter.status) return false;
      if (filter.check === "no-photos" && row.photos) return false;
      if (filter.check === "unverified" && row.verified) return false;
      if (filter.check === "no-price" && row.priced) return false;
      if (filter.check === "featured" && !row.featured) return false;
      return words.every((word) => row.search.includes(word));
    });
  }, [rows, filter.status, filter.check, filter.query]);
  const shown = filter.segment ? matching.filter((row) => row.segment === filter.segment) : matching;
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const tabs = [{ value: "", label: "All" }, ...segments.filter((segment) => rows.some((row) => row.segment === segment.value))];

  return (
    <>
      <div className="a-tabs" role="group" aria-label="Segment">
        {tabs.map((tab) => (
          <button key={tab.value} type="button" className={`a-tab${filter.segment === tab.value ? " is-on" : ""}`} aria-pressed={filter.segment === tab.value} onClick={() => change({ segment: tab.value })}>
            {tab.label} <span>{tab.value ? matching.filter((row) => row.segment === tab.value).length : matching.length}</span>
          </button>
        ))}
      </div>
      <div className="a-toolbar">
        <input type="search" className="a-search" placeholder="Search title, reference code, locality…" value={filter.query} onChange={(event) => change({ query: event.target.value })} aria-label="Search listings" />
        <select value={filter.status} onChange={(event) => change({ status: event.target.value })} aria-label="Status">
          <option value="">Any status</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select value={filter.check} onChange={(event) => change({ check: event.target.value })} aria-label="Show">
          {CHECKS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {visible.length ? (
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th scope="col">Listing</th>
                <th scope="col">Filed under</th>
                <th scope="col">Price</th>
                <th scope="col">Status</th>
                <th scope="col">Photos</th>
                <th scope="col">Verified</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    <Link href={`/admin/listings/${row.id}`}>{row.title}</Link>
                    <span className="a-sub">
                      #{row.id}
                      {row.ref ? ` · ${row.ref}` : ""} · {row.place}
                    </span>
                  </th>
                  <td>
                    {row.filed}
                    <span className="a-sub">{row.type}</span>
                  </td>
                  <td className="a-nowrap">{row.price}</td>
                  <td>
                    <span className={`a-pill a-pill--${row.status === "live" ? "contacted" : "spam"}`}>{STATUS_LABELS[row.status] || row.status}</span>
                    {row.featured ? <span className="a-pill a-pill--new">Featured</span> : null}
                    {row.expired ? <span className="a-sub">Redirects to its area</span> : null}
                  </td>
                  <td>{row.photos || <span className="a-muted">None</span>}</td>
                  <td>{row.verified || <span className="a-muted">Not yet</span>}</td>
                  <td className="a-actions">
                    <Link href={`/admin/listings/${row.id}`}>Edit</Link>
                    {row.path ? (
                      <a href={row.path} target="_blank" rel="noopener">
                        View
                      </a>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="a-empty">
          <p>No listings match. Clear the search or the filters to see them all.</p>
        </div>
      )}

      <div className="a-pager">
        <span className="a-muted" aria-live="polite">
          {shown.length
            ? `${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, shown.length)} of ${shown.length} ${shown.length === 1 ? "listing" : "listings"}`
            : "0 listings"}
        </span>
        {pages > 1 ? (
          <span className="a-row">
            <button type="button" className="a-btn a-btn--ghost" onClick={() => setPage(current - 1)} disabled={current <= 1}>
              Previous
            </button>
            <span className="a-muted">
              Page {current} of {pages}
            </span>
            <button type="button" className="a-btn a-btn--ghost" onClick={() => setPage(current + 1)} disabled={current >= pages}>
              Next
            </button>
          </span>
        ) : null}
      </div>
    </>
  );
}
