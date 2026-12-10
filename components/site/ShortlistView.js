"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProjectCard from "@/components/site/ProjectCard";
import { COMPARE_MAX, comparePath } from "@/lib/compare";
import { clearShortlist, useShortlist } from "@/lib/shortlist";

/** Loads the shortlisted projects (kept in this browser) and shows them as cards. */
export default function ShortlistView() {
  const slugs = useShortlist();
  const key = slugs.join(",");
  const [state, setState] = useState({ key: null, projects: [], error: false });

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    fetch(`/api/projects?slugs=${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data) => setState({ key, projects: data.projects || [], error: false }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ key, projects: [], error: true });
      });
    return () => controller.abort();
  }, [key]);

  if (!slugs.length) {
    return (
      <div className="empty-state">
        <h2>Your shortlist is empty</h2>
        <p>Tap the heart on any project to save it here. Your shortlist stays in this browser; no account is needed.</p>
        <Link className="btn btn--gold" href="/projects" style={{ marginTop: 16 }}>
          Browse projects
        </Link>
      </div>
    );
  }
  if (state.key !== key) return <p className="muted" aria-live="polite">Loading your shortlist…</p>;
  if (state.error) return <p className="form-alert form-alert--error">We could not load your shortlist. Please refresh the page.</p>;

  // Keep the order in which projects were saved; skip any that are no longer listed.
  const bySlug = new Map(state.projects.map((project) => [project.slug, project]));
  const projects = slugs.map((slug) => bySlug.get(slug)).filter(Boolean);
  return (
    <>
      <div className="results-meta">
        <p aria-live="polite">
          {projects.length} saved {projects.length === 1 ? "project" : "projects"}
          {projects.length < slugs.length ? ` (${slugs.length - projects.length} no longer listed)` : ""}
        </p>
        <div className="chip-row">
          {projects.length > 1 ? (
            <Link className="btn btn--gold btn--sm" href={comparePath(projects.slice(0, COMPARE_MAX).map((project) => project.slug))}>
              Compare {projects.length > COMPARE_MAX ? `the first ${COMPARE_MAX}` : "these"}
            </Link>
          ) : null}
          <button type="button" className="btn btn--outline btn--sm" onClick={() => clearShortlist()}>
            Clear shortlist
          </button>
        </div>
      </div>
      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} headingLevel={2} />
        ))}
      </div>
      <div className="card card--tint" style={{ marginTop: 28 }}>
        <h2>Compare these with an advisor</h2>
        <p className="muted small" style={{ margin: "6px 0 12px" }}>
          We can share current price sheets and arrange site visits for your shortlist in one trip.
        </p>
        <Link className="btn btn--gold" href="/contact">
          Talk to an advisor
        </Link>
      </div>
    </>
  );
}
