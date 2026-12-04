import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { dataDir } from "@/lib/store";

// Serves files uploaded in the admin (stored under <data dir>/media), because
// files added to /public after the build are not served in production.
const TYPES = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
};

export async function GET(request, { params }) {
  const { path: parts } = await params;
  if (!Array.isArray(parts) || !parts.length || parts.some((part) => !/^[a-z0-9][a-z0-9._-]{0,120}$/i.test(part) || part.includes(".."))) {
    return new Response("Not found", { status: 404 });
  }
  const root = path.join(dataDir(), "media");
  const file = path.join(root, ...parts);
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type || !file.startsWith(`${root}${path.sep}`)) return new Response("Not found", { status: 404 });
  try {
    const info = await stat(file);
    if (!info.isFile()) return new Response("Not found", { status: 404 });
    const body = await readFile(file);
    return new Response(body, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(body.length),
        // Upload names are unique, so a file never changes once written.
        "Cache-Control": "public, max-age=31536000, immutable",
        ...(type === "application/pdf" ? { "Content-Disposition": "inline" } : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
