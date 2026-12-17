import "server-only";
import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { connectDB } from "@/lib/db";
import { createListing, getListingByRefCode, normalizeListing } from "@/lib/listings";
import { toWebImage } from "@/lib/media-image";
import { saveMedia } from "@/lib/storage";
import { ImportRecordModel } from "@/models/ImportRecord";

/**
 * One-time import of listing bundles into the database (run by `npm run import:listings`).
 *
 * A bundle is a folder under data/import/ holding
 *   listings.json   { name, note, defaults: { ... }, listings: [{ ref, ...fields, photos: ["file.webp"] }] }
 *   photos/         the files named in `photos`; the first one becomes the listing's cover image
 *
 * `ref` is the team's reference code. The other fields are the ones the admin listing form saves
 * (type, deal, city, locality, price, plotArea ...) and go through the same checks as that form.
 * `photosHeldBack` is a note for people (photos that were left out, and why); the import skips it.
 * Photos are prepared like admin uploads and stored where uploads go: Amazon S3, or the media folder.
 * The same file may be named by several listings; it is stored once.
 *
 * The site never reads these folders. Once imported, a listing lives in MongoDB and is edited in the
 * admin; the ledger (models/ImportRecord.js) makes sure a second run does not bring it back or copy it.
 * A bundle that has been imported everywhere it needs to be can be deleted from the repository.
 */

const BUNDLE_NAME = /^[a-z0-9][a-z0-9-]{0,60}$/;
const REF = /^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,39}$/;
const PHOTO_NAME = /^[A-Za-z0-9][A-Za-z0-9 ._()-]{0,120}\.(jpe?g|png|webp|avif)$/i;

export function importRoot() {
  return path.join(process.cwd(), "data", "import");
}

const isFile = (file) => stat(file).then((info) => info.isFile(), () => false);

/** Names of the bundles in data/import/, in alphabetical order. */
export async function listBundles() {
  const entries = await readdir(importRoot(), { withFileTypes: true }).catch((error) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const names = [];
  for (const entry of entries) {
    if (entry.isDirectory() && BUNDLE_NAME.test(entry.name) && (await isFile(path.join(importRoot(), entry.name, "listings.json")))) names.push(entry.name);
  }
  return names.sort();
}

/** Read and check a bundle's manifest. Throws an Error that says what is wrong with it. */
export async function readBundle(name) {
  if (!BUNDLE_NAME.test(name)) throw new Error(`"${name}" is not a valid bundle name.`);
  const dir = path.join(importRoot(), name);
  let manifest;
  try {
    manifest = JSON.parse(await readFile(path.join(dir, "listings.json"), "utf8"));
  } catch (error) {
    throw new Error(`Cannot read data/import/${name}/listings.json: ${error.message}`);
  }
  if (!manifest || typeof manifest !== "object" || !Array.isArray(manifest.listings) || !manifest.listings.length) {
    throw new Error(`data/import/${name}/listings.json has no "listings".`);
  }
  const defaults = manifest.defaults && typeof manifest.defaults === "object" ? manifest.defaults : {};
  const seen = new Set();
  const listings = [];
  for (const [index, entry] of manifest.listings.entries()) {
    const { ref, photos = [], ...fields } = entry && typeof entry === "object" ? entry : {};
    if (typeof ref !== "string" || !REF.test(ref)) throw new Error(`Listing ${index + 1} in "${name}" needs a "ref" (letters, digits, dashes).`);
    if (seen.has(ref)) throw new Error(`"${name}" has the ref ${ref} twice.`);
    seen.add(ref);
    if (!Array.isArray(photos)) throw new Error(`${ref}: "photos" must be a list of file names.`);
    for (const photo of photos) {
      if (typeof photo !== "string" || !PHOTO_NAME.test(photo)) throw new Error(`${ref}: "${photo}" is not a photo file name.`);
    }
    delete fields.photosHeldBack;
    listings.push({ ref, fields: { ...defaults, ...fields }, photos: photos.map((photo) => path.join(dir, "photos", photo)) });
  }
  return { name, title: typeof manifest.name === "string" ? manifest.name : name, listings };
}

/** A photo's bytes, ready for the site. A file that is not there is reported by name, not by path. */
async function readPhoto(file) {
  const bytes = await readFile(file).catch((error) => {
    if (error.code === "ENOENT") throw new Error(`photo ${path.basename(file)} is missing from ${path.relative(process.cwd(), path.dirname(file))}/`);
    throw error;
  });
  try {
    // Bundle photos are usually WebP already, sized for the site: those are stored as they are.
    // Anything else is converted, a little above the admin's quality since it was compressed once before.
    return await toWebImage(bytes, { quality: 90, keepWebp: true });
  } catch (error) {
    throw new Error(`photo ${path.basename(file)} cannot be read as an image (${error.message})`);
  }
}

async function uploadPhoto(file) {
  const image = await readPhoto(file);
  // Named after its content, so running the import again writes the same file, not a copy.
  const hash = createHash("sha256").update(image.body).digest("hex").slice(0, 24);
  return saveMedia({ name: `listings/${hash}.${image.extension}`, body: image.body, contentType: image.contentType });
}

/**
 * Import one bundle. Returns { bundle, total, created, existing, failed }.
 * With `dryRun` nothing is written: every listing and photo is only checked.
 */
export async function importBundle(name, { dryRun = false, log = () => {} } = {}) {
  const bundle = await readBundle(name);
  const result = { bundle: name, total: bundle.listings.length, created: 0, existing: 0, failed: 0 };
  if (!dryRun) await connectDB();
  const remember = (key, ref, listingId) => ImportRecordModel.updateOne({ _id: key }, { $setOnInsert: { bundle: name, ref, listingId } }, { upsert: true });
  // One upload (or one check) per file, however many listings show it.
  const once = (work) => {
    const done = new Map();
    return (file) => {
      if (!done.has(file)) done.set(file, work(file));
      return done.get(file);
    };
  };
  const check = once((file) => readPhoto(file).then(() => true)); // keep the verdict, not the image
  const upload = once(uploadPhoto);

  // The manifest lists the newest listing first, the way the site shows them. Create them last to
  // first, so the first one gets the highest listing number and the site's order matches the manifest.
  for (const item of [...bundle.listings].reverse()) {
    const key = `${name}/${item.ref}`;
    try {
      if (dryRun) {
        const { error } = normalizeListing({ ...item.fields, refCode: item.ref, photos: [] });
        if (error) throw new Error(error);
        await Promise.all(item.photos.map(check));
        result.created += 1;
        continue;
      }
      if (await ImportRecordModel.exists({ _id: key })) {
        result.existing += 1;
        continue;
      }
      const already = await getListingByRefCode(item.ref);
      if (already) {
        // Added by hand, or by a run that stopped half-way: keep that listing and note it.
        await remember(key, item.ref, already.id);
        result.existing += 1;
        log(`  = ${item.ref} is already listing ${already.id}`);
        continue;
      }
      const photos = (await Promise.all(item.photos.map(upload))).map((src) => ({ src }));
      const { listing, error } = await createListing({ ...item.fields, refCode: item.ref, photos }, { createdBy: "import" });
      if (error) throw new Error(error);
      await remember(key, item.ref, listing.id);
      result.created += 1;
      log(`  + ${item.ref} -> listing ${listing.id} (${photos.length} ${photos.length === 1 ? "photo" : "photos"})`);
    } catch (error) {
      result.failed += 1;
      log(`  ! ${item.ref}: ${error.message}`);
    }
  }
  return result;
}
