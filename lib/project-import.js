import "server-only";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import seedProjects from "@/data/seed/projects.json";
import { toWebImage } from "@/lib/media-image";
import { normalizeProject } from "@/lib/projects";
import { saveMedia } from "@/lib/storage";
import { readCollection, updateCollection } from "@/lib/store";

/**
 * Bulk import of new projects from a bundle: a folder under data/import-projects/ holding
 * a projects.json with
 *   { "bundle": "<name>", "projects": [{ "ref": "<source id>", "project": { ...project fields } }],
 *     "files": { "<file id>": { "sourceUrl": "https://...", "sha256": "<hex>", "type": "image" | "pdf" } } }
 *
 * Image and brochure fields hold "@file:<file id>". Each file is fetched from its source address,
 * checked against its SHA-256, turned into a WebP (images) and saved to the image storage like an
 * admin upload. The project then goes through the same checks as an admin save (normalizeProject).
 *
 * Each project is imported once, recorded by bundle and ref in the "project-imports" collection:
 * a project the team later edits or deletes in the admin is never brought back or overwritten.
 * A project whose URL slug is already taken is left out (the existing project stays as it is).
 */

const ROOT = path.join(process.cwd(), "data", "import-projects");
const REF = "@file:";
const BATCH = 10; // projects saved per write, so an interrupted run keeps what it finished
const PARALLEL = 4; // file downloads at once

export async function listProjectBundles() {
  try {
    const entries = await readdir(ROOT, { withFileTypes: true });
    return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function readBundle(name) {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid bundle name: ${name}`);
  const data = JSON.parse(await readFile(path.join(ROOT, name, "projects.json"), "utf8"));
  if (!Array.isArray(data.projects)) throw new Error(`data/import-projects/${name}/projects.json has no "projects".`);
  return { projects: data.projects, files: data.files || {} };
}

/** Every "@file:" reference inside a value. */
function refsIn(value, found = new Set()) {
  if (typeof value === "string") {
    if (value.startsWith(REF)) found.add(value.slice(REF.length));
  } else if (Array.isArray(value)) {
    value.forEach((item) => refsIn(item, found));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => refsIn(item, found));
  }
  return found;
}

/** Swap each "@file:" reference for its stored address; a reference that failed becomes "". */
function resolveRefs(value, stored) {
  if (typeof value === "string") return value.startsWith(REF) ? stored.get(value.slice(REF.length)) || "" : value;
  if (Array.isArray(value)) return value.map((item) => resolveRefs(item, stored));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveRefs(item, stored)]));
  }
  return value;
}

async function fetchFile(file) {
  const url = new URL(file.sourceUrl);
  if (url.protocol !== "https:") throw new Error("not an https address");
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const sha = createHash("sha256").update(bytes).digest("hex");
  if (file.sha256 && sha !== file.sha256) throw new Error("file differs from the one in the bundle");
  return bytes;
}

async function storeFile(bundle, id, file) {
  const bytes = await fetchFile(file);
  if (file.type === "pdf") {
    if (bytes.subarray(0, 5).toString() !== "%PDF-") throw new Error("not a PDF");
    return saveMedia({ name: `projects/${bundle}/${id}.pdf`, body: bytes, contentType: "application/pdf" });
  }
  const image = await toWebImage(bytes);
  return saveMedia({ name: `projects/${bundle}/${id}.webp`, body: image.body, contentType: image.contentType });
}

async function inParallel(items, limit, work) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) await work(items[next++]);
    }),
  );
}

/**
 * Import one bundle. Returns counts: created, existing (imported before), taken (slug already used),
 * failed and total.
 */
export async function importProjectBundle(name, { dryRun = false, log = () => {} } = {}) {
  const { projects, files } = await readBundle(name);
  const records = await readCollection("project-imports", []);
  const done = new Set(records.filter((record) => record.bundle === name).map((record) => record.ref));
  const current = await readCollection("projects", seedProjects);
  const slugs = new Set(current.map((project) => project.slug));
  const result = { created: 0, existing: 0, taken: 0, failed: 0, total: projects.length };

  const todo = [];
  for (const entry of projects) {
    if (done.has(entry.ref)) {
      result.existing += 1;
      continue;
    }
    const missing = [...refsIn(entry.project)].filter((id) => !files[id]);
    if (missing.length) {
      result.failed += 1;
      log(`  ${entry.ref}: the bundle has no file entry for ${missing.join(", ")}`);
      continue;
    }
    // Check the fields with placeholder addresses before any file is fetched.
    const check = normalizeProject(resolveRefs(entry.project, { get: (id) => `/media/check/${id}.webp` }));
    if (check.error) {
      result.failed += 1;
      log(`  ${entry.ref}: ${check.error}`);
      continue;
    }
    if (slugs.has(check.project.slug)) {
      result.taken += 1;
      log(`  ${entry.ref}: /projects/${check.project.slug} already exists, left out`);
      continue;
    }
    slugs.add(check.project.slug);
    todo.push(entry);
  }
  if (dryRun) {
    result.created = todo.length;
    return result;
  }

  const stored = new Map(); // file id -> address, shared across projects (developer logos)
  const failedFiles = new Set();
  for (let start = 0; start < todo.length; start += BATCH) {
    const batch = todo.slice(start, start + BATCH);
    const ids = [...new Set(batch.flatMap((entry) => [...refsIn(entry.project)]))].filter(
      (id) => !stored.has(id) && !failedFiles.has(id),
    );
    await inParallel(ids, PARALLEL, async (id) => {
      try {
        stored.set(id, await storeFile(name, id, files[id]));
      } catch (error) {
        failedFiles.add(id);
        log(`  file ${id}: ${error.message}`);
      }
    });

    const ready = [];
    for (const entry of batch) {
      const input = resolveRefs(entry.project, stored);
      // Drop gallery pictures and plans whose file did not arrive; the main image is required.
      input.images.gallery = (input.images.gallery || []).filter((item) => item.src);
      input.images.floorPlans = (input.images.floorPlans || []).filter((item) => item.src);
      const { project, error } = normalizeProject(input);
      if (error) {
        result.failed += 1;
        log(`  ${entry.ref}: ${error}${error.includes("hero") ? " (its main image could not be fetched; run the import again later)" : ""}`);
        continue;
      }
      ready.push({ ref: entry.ref, project });
    }
    if (!ready.length) continue;

    const added = await updateCollection("projects", seedProjects, (list) => {
      const taken = new Set(list.map((project) => project.slug));
      const fresh = ready.filter((item) => !taken.has(item.project.slug));
      return { value: [...list, ...fresh.map((item) => item.project)], result: fresh };
    });
    await updateCollection("project-imports", [], (list) => ({
      value: [...list, ...added.map((item) => ({ bundle: name, ref: item.ref, slug: item.project.slug, importedAt: new Date().toISOString() }))],
      result: null,
    }));
    result.created += added.length;
    result.taken += ready.length - added.length;
    log(`  ${Math.min(start + BATCH, todo.length)} of ${todo.length} processed, ${result.created} added`);
  }
  return result;
}
