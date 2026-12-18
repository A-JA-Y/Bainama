import "server-only";
import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { connectDB } from "@/lib/db";
import { createListing, getListing, getListingByRefCode, normalizeListing, updateListing } from "@/lib/listings";
import { toWebImage } from "@/lib/media-image";
import { saveMedia } from "@/lib/storage";
import { ImportRecordModel } from "@/models/ImportRecord";

/**
 * One-time import of listing bundles into the database (run by `npm run import:listings`).
 *
 * A bundle is a folder under data/import/ holding
 *   listings.json   { name, revision, note, defaults: { ... }, listings: [{ ref, ...fields, photos: ["file.webp"] }] }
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
 *
 * A bundle that is issued again with more in it carries a higher `revision` (a whole number; 1 when
 * left out). The next run then brings each listing it imported earlier up to date, once:
 *   - a listing nobody has changed since the import becomes what the manifest now says, photos included;
 *   - a listing the team has edited keeps all of it: only the descriptive fields that are still empty
 *     are filled in (FILL_WHEN_EMPTY), and it gets the photos only if it has none;
 *   - a listing the team deleted stays deleted.
 * Listings the manifest adds are created as usual.
 */

const BUNDLE_NAME = /^[a-z0-9][a-z0-9-]{0,60}$/;
const REF = /^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,39}$/;
const PHOTO_NAME = /^[A-Za-z0-9][A-Za-z0-9 ._()-]{0,120}\.(jpe?g|png|webp|avif)$/i;

export function importRoot() {
  return path.join(process.cwd(), "data", "import");
}

/** What a newer revision may fill in on a listing the team has edited. Price, size, status and dates are never among them. */
const FILL_WHEN_EMPTY = [
  "description", "amenities", "area", "locality", "landmark", "address", "pincode", "furnishing", "facing", "floorNumber", "totalFloors",
  "parkingCovered", "parkingOpen", "buildingAgeYears", "ownership", "authority", "fireNoc", "powerLoadKva", "floorHeightM", "loadingDock", "roadWidthM",
  "tenantName", "leaseTerm", "rentEscalation",
];
const isEmpty = (value) => value === null || value === undefined || value === "" || value === "unknown" || (Array.isArray(value) && !value.length);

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
  const revision = manifest.revision === undefined ? 1 : manifest.revision;
  if (!Number.isInteger(revision) || revision < 1) throw new Error(`data/import/${name}/listings.json: "revision" must be a whole number, 1 or more.`);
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
    // `own` is what the manifest says about this listing itself; `fields` has the bundle's defaults underneath.
    listings.push({ ref, own: fields, fields: { ...defaults, ...fields }, photos: photos.map((photo) => path.join(dir, "photos", photo)) });
  }
  return { name, title: typeof manifest.name === "string" ? manifest.name : name, revision, listings };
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
 * Import one bundle. Returns { bundle, total, created, updated, existing, failed }.
 * With `dryRun` nothing is written: every listing and photo is only checked.
 */
export async function importBundle(name, { dryRun = false, log = () => {} } = {}) {
  const bundle = await readBundle(name);
  const result = { bundle: name, total: bundle.listings.length, created: 0, updated: 0, existing: 0, failed: 0 };
  if (!dryRun) await connectDB();
  // `syncedAt` is the listing's own "last changed" time as the import left it: while the two still
  // match, nobody has edited the listing since. `adopted` marks a listing that was not made by the import.
  const remember = (key, ref, listing, { adopted = false } = {}) =>
    ImportRecordModel.updateOne(
      { _id: key },
      { $setOnInsert: { bundle: name, ref, listingId: listing.id, revision: bundle.revision, ...(adopted ? { adopted: true } : { syncedAt: new Date(listing.updatedAt) }) } },
      { upsert: true },
    );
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
  const uploadAll = async (files) => (await Promise.all(files.map(upload))).map((src) => ({ src }));
  const photoCount = (count) => `${count} ${count === 1 ? "photo" : "photos"}`;

  /** Bring a listing from an earlier revision of this bundle up to date. Returns what to tell the log. */
  const refresh = async (item, record) => {
    const mark = (set = {}) => ImportRecordModel.updateOne({ _id: record._id }, { $set: { revision: bundle.revision, ...set } });
    const current = await getListing(record.listingId);
    if (!current) {
      await mark();
      return { changed: false, note: "was deleted in the admin and stays deleted" };
    }
    const untouched = !record.adopted && Date.parse(current.updatedAt) === (record.syncedAt ? record.syncedAt.getTime() : Date.parse(current.createdAt));
    if (untouched) {
      const photos = await uploadAll(item.photos);
      const { listing, error } = await updateListing(current.id, { ...item.fields, refCode: current.refCode || item.ref, photos });
      if (error) throw new Error(error);
      await mark({ syncedAt: new Date(listing.updatedAt) });
      return { changed: true, note: `listing ${listing.id} updated (${photoCount(photos.length)})` };
    }
    // Edited by the team (or not made by the import): add what is missing, change nothing that is there.
    const fill = {};
    for (const field of FILL_WHEN_EMPTY) {
      if (isEmpty(current[field]) && !isEmpty(item.own[field])) fill[field] = item.own[field];
    }
    if (!current.photos.length && item.photos.length) fill.photos = await uploadAll(item.photos);
    const filled = Object.keys(fill);
    if (filled.length) {
      const { error } = await updateListing(current.id, { ...current, ...fill });
      if (error) throw new Error(error);
    }
    await mark();
    return { changed: filled.length > 0, note: `listing ${current.id} was edited in the admin: ${filled.length ? `only filled in ${filled.join(", ")}` : "nothing to add"}` };
  };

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
      const record = await ImportRecordModel.findById(key);
      if (record) {
        if ((record.revision || 1) >= bundle.revision) {
          result.existing += 1;
          continue;
        }
        const { changed, note } = await refresh(item, record);
        result[changed ? "updated" : "existing"] += 1;
        log(`  ${changed ? "~" : "="} ${item.ref}: ${note}`);
        continue;
      }
      const already = await getListingByRefCode(item.ref);
      if (already) {
        // Added by hand, or by a run that stopped half-way: keep that listing and note it.
        await remember(key, item.ref, already, { adopted: true });
        result.existing += 1;
        log(`  = ${item.ref} is already listing ${already.id}`);
        continue;
      }
      const photos = await uploadAll(item.photos);
      const { listing, error } = await createListing({ ...item.fields, refCode: item.ref, photos }, { createdBy: "import" });
      if (error) throw new Error(error);
      await remember(key, item.ref, listing);
      result.created += 1;
      log(`  + ${item.ref} -> listing ${listing.id} (${photoCount(photos.length)})`);
    } catch (error) {
      result.failed += 1;
      log(`  ! ${item.ref}: ${error.message}`);
    }
  }
  return result;
}
