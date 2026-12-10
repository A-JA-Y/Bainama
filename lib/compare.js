// Project comparison: the parts shared by the server (the /compare page) and the browser.

/** How many projects fit side by side. */
export const COMPARE_MAX = 3;

const SLUG = /^[a-z0-9-]{1,100}$/;

/** "a,b,c" (the ?p= value of /compare) -> unique, valid slugs, at most COMPARE_MAX. */
export function parseCompareParam(value) {
  const raw = String(Array.isArray(value) ? value[0] : (value ?? ""));
  return [...new Set(raw.split(",").map((slug) => slug.trim()).filter((slug) => SLUG.test(slug)))].slice(0, COMPARE_MAX);
}

/** The address of a comparison. It holds the whole selection, so it can be shared. */
export function comparePath(slugs = []) {
  const list = slugs.filter((slug) => SLUG.test(slug)).slice(0, COMPARE_MAX);
  return list.length ? `/compare?p=${list.join(",")}` : "/compare";
}
