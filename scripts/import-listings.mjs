#!/usr/bin/env node
// Imports the listing bundles in data/import/ into MongoDB, and their photos into Amazon S3
// (or the media folder when S3 is not set up). Safe to run again: a listing is imported once, and
// brought up to date once more only when its bundle is issued again with a higher "revision".
//
// Usage: npm run import:listings                       every bundle
//        npm run import:listings -- warehouse          one bundle (a folder name in data/import/)
//        npm run import:listings -- --dry-run          check the bundles, write nothing
//
// It reads the same .env files as the site (.env.production, .env.local, .env).
import { createRequire, register } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root); // data/import and the default data folder are found from the project root
// @next/env is the loader Next.js itself uses for .env files. It is taken from next's own
// dependencies, so it is always the copy that matches the installed Next.js.
const require = createRequire(import.meta.url);
const { loadEnvConfig } = createRequire(require.resolve("next/package.json"))("@next/env");
loadEnvConfig(root, false, { info() {}, error: console.error });
register("./app-hooks.mjs", import.meta.url);

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const unknown = args.filter((arg) => arg.startsWith("-") && arg !== "--dry-run");
if (unknown.length) {
  console.error(`Unknown option: ${unknown.join(", ")}\nUsage: npm run import:listings -- [bundle ...] [--dry-run]`);
  process.exit(2);
}

const { dbConfigured, disconnectDB } = await import("@/lib/db");
const { importBundle, listBundles } = await import("@/lib/listing-import");
const { s3Configured } = await import("@/lib/storage");

if (!dryRun && !dbConfigured()) {
  console.error("MONGODB_URI is not set, so there is no database to import into. Add it to .env.production (or .env.local) and run this again.");
  process.exit(1);
}

const named = args.filter((arg) => !arg.startsWith("-"));
const bundles = named.length ? named : await listBundles();
if (!bundles.length) {
  console.log("No bundles in data/import/. Nothing to import.");
  process.exit(0);
}

let failed = 0;
try {
  if (!dryRun) console.log(`Photos go to ${s3Configured() ? `Amazon S3 (${process.env.S3_BUCKET})` : "the media folder on this server"}.`);
  for (const name of bundles) {
    console.log(`${name}:`);
    const result = await importBundle(name, { dryRun, log: console.log });
    failed += result.failed;
    console.log(
      dryRun
        ? `  ${result.created} of ${result.total} listings are ready to import${result.failed ? `, ${result.failed} have problems` : ""}.`
        : `  ${result.created} added, ${result.updated ? `${result.updated} updated, ` : ""}${result.existing} already imported${result.failed ? `, ${result.failed} failed` : ""} (${result.total} in the bundle).`,
    );
  }
} catch (error) {
  failed += 1;
  console.error(error.message);
} finally {
  await disconnectDB().catch(() => {});
}
if (failed) console.error("Some listings were not imported. Fix the problem above and run this again: finished ones are skipped.");
process.exit(failed ? 1 : 0);
