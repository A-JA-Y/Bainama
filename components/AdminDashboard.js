"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const blankProperty = {
  name: "",
  location: "",
  price: "Price on request",
  category: "Residential",
  status: "Project",
  website: "",
  image: "",
  description: "",
  highlights: "",
};

const editableFields = [
  ["name", "Project name", "Project name"],
  ["location", "Location", "City, region"],
  ["price", "Price", "Price on request"],
  ["category", "Category", "Residential"],
  ["status", "Label", "Project"],
  ["website", "Official website URL", "https://example.com"],
  ["image", "Image URL", "https://images.example.com/photo.jpg"],
];

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState("");
  const [properties, setProperties] = useState([]);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadProperties = useCallback(async () => {
    const response = await fetch("/api/properties", { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load properties.");
    setProperties(await response.json());
  }, []);

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json())
      .then(async ({ authenticated: isAuthenticated }) => {
        setAuthenticated(isAuthenticated);
        if (isAuthenticated) await loadProperties();
      })
      .catch(() => setError("Unable to connect to the admin service."))
      .finally(() => setLoading(false));
  }, [loadProperties]);

  async function signIn(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      setAuthenticated(true);
      setPassword("");
      await loadProperties();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function editProperty(property) {
    setDraft({ ...property, highlights: property.highlights.join(", ") });
    setError("");
  }

  async function saveProperty(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const isEditing = Boolean(draft.slug);
    const body = {
      ...draft,
      highlights: draft.highlights.split(",").map((item) => item.trim()).filter(Boolean),
    };
    try {
      const response = await fetch(
        isEditing ? `/api/properties/${encodeURIComponent(draft.slug)}` : "/api/properties",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save property.");
      setDraft(null);
      await loadProperties();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteProperty(property) {
    if (!window.confirm(`Delete “${property.name}”? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/properties/${encodeURIComponent(property.slug)}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to delete property.");
      await loadProperties();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setProperties([]);
    setDraft(null);
  }

  if (loading) {
    return <main className="admin-shell"><p className="loading-state">Loading admin…</p></main>;
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <Link className="brand" href="/">
          <span className="brand-mark">b</span>Bainama
        </Link>
        {authenticated && (
          <div className="header-actions">
            <Link href="/" className="text-link">View site</Link>
            <button type="button" className="button button--light button--small" onClick={signOut}>Sign out</button>
          </div>
        )}
      </header>

      {!authenticated ? (
        <section className="login-wrap">
          <div className="login-card">
            <p className="eyebrow" style={{ color: "var(--green)" }}>Property management</p>
            <h1>Welcome back.</h1>
            <p>Sign in to add, update, and remove projects from the Bainama marketplace.</p>
            {error && <p className="error-message" role="alert">{error}</p>}
            <form onSubmit={signIn}>
              <div className="field">
                <label htmlFor="admin-password">Admin password</label>
                <input
                  autoComplete="current-password"
                  id="admin-password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </div>
              <button className="button" disabled={busy} type="submit">
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </div>
        </section>
      ) : (
        <section className="admin-main">
          <div className="admin-heading">
            <div>
              <h1>Properties</h1>
              <p>Manage the projects shown in your marketplace.</p>
            </div>
            {!draft && (
              <button
                className="button"
                onClick={() => { setDraft({ ...blankProperty }); setError(""); }}
                type="button"
              >
                + Add property
              </button>
            )}
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          {draft ? (
            <form className="admin-card admin-form" onSubmit={saveProperty}>
              <h2 className="field--wide">{draft.slug ? "Edit property" : "Add a property"}</h2>
              {editableFields.map(([key, label, placeholder]) => (
                <div className="field" key={key}>
                  <label htmlFor={`property-${key}`}>{label}</label>
                  <input
                    id={`property-${key}`}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                    placeholder={placeholder}
                    required={["name", "location", "website", "image"].includes(key)}
                    type={key === "website" || key === "image" ? "url" : "text"}
                    value={draft[key] || ""}
                  />
                </div>
              ))}
              <div className="field field--wide">
                <label htmlFor="property-description">Description</label>
                <textarea
                  id="property-description"
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                  value={draft.description || ""}
                />
              </div>
              <div className="field field--wide">
                <label htmlFor="property-highlights">Highlights (separate with commas)</label>
                <input
                  id="property-highlights"
                  onChange={(event) => setDraft({ ...draft, highlights: event.target.value })}
                  value={draft.highlights || ""}
                />
              </div>
              <div className="form-actions">
                <button className="button button--light" onClick={() => setDraft(null)} type="button">Cancel</button>
                <button className="button" disabled={busy} type="submit">{busy ? "Saving…" : "Save property"}</button>
              </div>
            </form>
          ) : (
            <div className="admin-card admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Property</th><th>Location</th><th>Price</th><th>Actions</th></tr></thead>
                <tbody>
                  {properties.map((property) => (
                    <tr key={property.slug}>
                      <td>{property.name}</td>
                      <td>{property.location}</td>
                      <td>{property.price}</td>
                      <td>
                        <div className="admin-table-actions">
                          <button className="button button--light button--small" onClick={() => editProperty(property)} type="button">Edit</button>
                          <button className="button button--small" disabled={busy} onClick={() => deleteProperty(property)} type="button">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
