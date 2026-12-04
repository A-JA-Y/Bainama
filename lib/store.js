import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Tiny JSON-file store. Each collection lives in `<dataDir>/<name>.json`.
 * Until a collection is first written, reads fall back to the committed seed.
 *
 * Writes are atomic (temp file + rename) and serialised through an in-process
 * queue, so concurrent admin saves cannot interleave. This suits a single
 * Node.js instance with a persistent disk; swap this module for a database
 * before running several instances.
 */

export function dataDir() {
  return process.env.BAINAMA_DATA_DIR || path.join(process.cwd(), "storage");
}

function collectionPath(name) {
  if (!/^[a-z-]+$/.test(name)) throw new Error(`Invalid collection name: ${name}`);
  return path.join(dataDir(), `${name}.json`);
}

export async function readCollection(name, seed) {
  try {
    return JSON.parse(await readFile(collectionPath(name), "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return structuredClone(seed);
  }
}

let writeQueue = Promise.resolve();

function serialise(task) {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => {});
  return run;
}

/** Write a collection. Call only from inside updateCollection's `mutate` (it holds the write lock). */
export async function writeCollection(name, value) {
  const file = collectionPath(name);
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporary, file);
}

/**
 * Read-modify-write a collection under the write lock.
 * `mutate` receives a deep copy and returns `{ value, result }`.
 */
export function updateCollection(name, seed, mutate) {
  return serialise(async () => {
    const current = await readCollection(name, seed);
    const { value, result } = await mutate(current);
    await writeCollection(name, value);
    return result;
  });
}
