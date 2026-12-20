// Lets a plain `node` script import the app's own modules the way Next.js does:
//   "@/lib/..."     resolves from the repository root (see jsconfig.json)
//   "server-only"   is a no-op outside the Next.js build
//   the app's .js files are ES modules (package.json has no "type", so Node would guess CommonJS)
// Registered by scripts/import-listings.mjs with module.register().
import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootUrl = pathToFileURL(`${root}${path.sep}`).href;

function findFile(base) {
  for (const candidate of [base, `${base}.js`, `${base}.mjs`, path.join(base, "index.js")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
  if (specifier.startsWith("@/")) {
    const file = findFile(path.join(root, specifier.slice(2)));
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.startsWith(rootUrl) && url.endsWith(".js") && !url.includes("/node_modules/")) {
    return { format: "module", source: await readFile(new URL(url)), shortCircuit: true };
  }
  // The app imports its JSON files (e.g. data/seed/projects.json) without `with { type: "json" }`,
  // as the Next.js bundler allows; plain Node needs the attribute, so serve them as a module here.
  if (url.startsWith(rootUrl) && url.endsWith(".json") && !url.includes("/node_modules/")) {
    const json = await readFile(new URL(url), "utf8");
    return { format: "module", source: `export default ${JSON.stringify(JSON.parse(json))};`, shortCircuit: true };
  }
  return nextLoad(url, context);
}
