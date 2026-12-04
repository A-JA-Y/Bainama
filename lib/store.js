import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Tiny JSON store. Each collection is one JSON document; until a collection is
 * first written, reads fall back to the committed seed.
 *
 * Two backends:
 * - Vercel Blob (private store), used when BLOB_READ_WRITE_TOKEN is set, as it is
 *   on Vercel once a Blob store is connected. Serverless instances have no
 *   lasting disk, so data and uploads live in the store. Writes are conditional
 *   on the ETag read, and retried, so two instances saving at once cannot
 *   overwrite each other's change.
 * - Local files in <dataDir>/<name>.json for `next start` on a server with a
 *   persistent disk. Writes are atomic (temp file + rename) and serialised
 *   through an in-process queue.
 */

export function dataDir() {
  return process.env.BAINAMA_DATA_DIR || path.join(process.cwd(), "storage");
}

const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function checkName(name) {
  if (!/^[a-z-]+$/.test(name)) throw new Error(`Invalid collection name: ${name}`);
  return name;
}

const collectionPath = (name) => path.join(dataDir(), `${checkName(name)}.json`);
const blobPath = (name) => `data/${checkName(name)}.json`;

async function blobGet(pathname) {
  const { get } = await import("@vercel/blob");
  // useCache: false reads from origin, so a save is visible on the very next request.
  const result = await get(pathname, { access: "private", useCache: false }).catch((error) => {
    if (error?.name === "BlobNotFoundError") return null;
    throw error;
  });
  if (!result || result.statusCode !== 200) return null;
  return { bytes: Buffer.from(await new Response(result.stream).arrayBuffer()), etag: result.blob.etag, contentType: result.blob.contentType };
}

async function blobPut(pathname, body, contentType, etag) {
  const { put } = await import("@vercel/blob");
  return put(pathname, body, {
    access: "private",
    addRandomSuffix: false,
    contentType,
    cacheControlMaxAge: 60,
    ...(etag ? { ifMatch: etag } : { allowOverwrite: etag === undefined }),
  });
}

async function readWithTag(name, seed) {
  if (blobEnabled()) {
    const found = await blobGet(blobPath(name));
    // etag null: the document does not exist yet, so the first write must create it.
    return found ? { value: JSON.parse(found.bytes.toString("utf8")), etag: found.etag } : { value: structuredClone(seed), etag: null };
  }
  try {
    return { value: JSON.parse(await readFile(collectionPath(name), "utf8")) };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return { value: structuredClone(seed) };
  }
}

export async function readCollection(name, seed) {
  return (await readWithTag(name, seed)).value;
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** Write a collection unconditionally. Call only from inside updateCollection's `mutate`. */
export async function writeCollection(name, value) {
  if (blobEnabled()) {
    await blobPut(blobPath(name), json(value), "application/json");
    return;
  }
  const file = collectionPath(name);
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, json(value), "utf8");
  await rename(temporary, file);
}

let writeQueue = Promise.resolve();

function serialise(task) {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => {});
  return run;
}

const conflict = (error) => ["BlobPreconditionFailedError", "BlobAccessError"].includes(error?.name) || /already exists|precondition/i.test(error?.message || "");

/**
 * Read-modify-write a collection under the write lock.
 * `mutate` receives a deep copy and returns `{ value, result }`.
 */
export function updateCollection(name, seed, mutate) {
  return serialise(async () => {
    for (let attempt = 0; ; attempt += 1) {
      const { value: current, etag } = await readWithTag(name, seed);
      const { value, result } = await mutate(current);
      if (!blobEnabled()) {
        await writeCollection(name, value);
        return result;
      }
      try {
        // null etag: create only (fails if another instance created it first).
        await blobPut(blobPath(name), json(value), "application/json", etag);
        return result;
      } catch (error) {
        if (!conflict(error) || attempt >= 4) throw error;
      }
    }
  });
}

/** Save an uploaded file under media/<relativePath>. */
export async function saveMedia(relativePath, bytes, contentType) {
  if (blobEnabled()) {
    await blobPut(`media/${relativePath}`, bytes, contentType, undefined);
    return;
  }
  const file = path.join(dataDir(), "media", relativePath);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
}

/** Read an uploaded file saved by saveMedia; null when it does not exist. */
export async function readMedia(relativePath) {
  if (blobEnabled()) return (await blobGet(`media/${relativePath}`))?.bytes || null;
  try {
    return await readFile(path.join(dataDir(), "media", relativePath));
  } catch {
    return null;
  }
}
