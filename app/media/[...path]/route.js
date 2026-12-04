import path from "node:path";
import { readMedia } from "@/lib/store";

// Serves files uploaded in the admin (data directory or Blob store), because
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
  const relative = parts.join("/");
  const type = TYPES[path.extname(relative).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const body = await readMedia(relative);
    if (!body) return new Response("Not found", { status: 404 });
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
