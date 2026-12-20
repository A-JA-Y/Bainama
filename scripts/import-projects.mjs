#!/usr/bin/env node
// Imports the project bundles in data/import-projects/ into the projects catalogue
// (BAINAMA_DATA_DIR/projects.json), and their images and brochures into Amazon S3 (or the media
// folder when S3 is not set up). Safe to run again: a project is imported once, and a project the
// team has since edited or deleted in the admin is left alone.
//
// Usage: npm run import:projects                        every bundle
//        npm run import:projects -- ncr-propertypistol  one bundle (a folder name in data/import-projects/)
//        npm run import:projects -- --dry-run           check the bundles, fetch and write nothing
//
// It reads the same .env files as the site (.env.production, .env.local, .env).
// Run it on the server, with the same BAINAMA_DATA_DIR as the site.
import { createRequire, register } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const require = createRequire(import.meta.url);
const { loadEnvConfig } = createRequire(require.resolve("next/package.json"))("@next/env");
loadEnvConfig(root, false, { info() {}, error: console.error });
register("./app-hooks.mjs", import.meta.url);

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const unknown = args.filter((arg) => arg.startsWith("-") && arg !== "--dry-run");
if (unknown.length) {
  console.error(`Unknown option: ${unknown.join(", ")}\nUsage: npm run import:projects -- [bundle ...] [--dry-run]`);
  process.exit(2);
}

const { importProjectBundle, listProjectBundles } = await import("@/lib/project-import");
const { s3Configured } = await import("@/lib/storage");
const { dataDir } = await import("@/lib/store");

const named = args.filter((arg) => !arg.startsWith("-"));
const bundles = named.length ? named : await listProjectBundles();
if (!bundles.length) {
  console.log("No bundles in data/import-projects/. Nothing to import.");
  process.exit(0);
}

let failed = 0;
try {
  if (!dryRun) {
    console.log(`Projects go to ${path.join(dataDir(), "projects.json")}.`);
    console.log(`Images go to ${s3Configured() ? `Amazon S3 (${process.env.S3_BUCKET})` : "the media folder on this server"}.`);
  }
  for (const name of bundles) {
    console.log(`${name}:`);
    const result = await importProjectBundle(name, { dryRun, log: console.log });
    failed += result.failed;
    const parts = [
      dryRun ? `${result.created} of ${result.total} projects are ready to import` : `${result.created} added`,
      result.existing ? `${result.existing} already imported` : "",
      result.taken ? `${result.taken} left out because their URL is taken` : "",
      result.failed ? `${result.failed} ${dryRun ? "have problems" : "failed"}` : "",
    ].filter(Boolean);
    console.log(`  ${parts.join(", ")} (${result.total} in the bundle).`);
  }
} catch (error) {
  failed += 1;
  console.error(error.message);
}
if (failed) console.error("Some projects were not imported. Fix the problem above and run this again: finished ones are skipped.");
process.exit(failed ? 1 : 0);
