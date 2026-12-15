import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { withAdmin } from "@/lib/admin-api";
import { saveMedia } from "@/lib/storage";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/**
 * POST /api/admin/upload (multipart, field "file").
 * Images are decoded, auto-rotated, resized to at most 2000 px and saved as WebP
 * without metadata (so phone GPS data never reaches the site). PDFs (brochures)
 * are stored as they are. Files go to Amazon S3 when S3_BUCKET is set (see lib/storage.js),
 * otherwise to <data dir>/media/YYYY/MM/ and are served by the /media route.
 */
export async function POST(request) {
  return withAdmin(request, async () => {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return Response.json({ error: "Choose a file to upload." }, { status: 400 });
    if (file.size > MAX_UPLOAD_BYTES) return Response.json({ error: "That file is larger than 10 MB." }, { status: 413 });

    const bytes = Buffer.from(await file.arrayBuffer());
    const now = new Date();
    const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const id = randomBytes(9).toString("base64url").replace(/[^A-Za-z0-9]/g, "x");

    if (bytes.subarray(0, 5).toString("latin1") === "%PDF-") {
      const src = await saveMedia({ name: `${folder}/${id}.pdf`, body: bytes, contentType: "application/pdf" });
      return Response.json({ src, kind: "pdf" }, { status: 201 });
    }

    let output;
    try {
      output = await sharp(bytes, { limitInputPixels: 120_000_000 })
        .rotate()
        .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      return Response.json({ error: "That file is not an image we can read. Use JPG, PNG, WebP or AVIF, or a PDF." }, { status: 400 });
    }
    const src = await saveMedia({ name: `${folder}/${id}.webp`, body: output.data, contentType: "image/webp" });
    return Response.json({ src, kind: "image", width: output.info.width, height: output.info.height }, { status: 201 });
  });
}
