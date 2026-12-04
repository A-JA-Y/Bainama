import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { withAdmin } from "@/lib/admin-api";
import { dataDir } from "@/lib/store";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/**
 * POST /api/admin/upload (multipart, field "file").
 * Images are decoded, auto-rotated, resized to at most 2000 px and saved as WebP
 * without metadata (so phone GPS data never reaches the site). PDFs (brochures)
 * are stored as they are. Files go to <data dir>/media/YYYY/MM/ and are served by
 * the /media route.
 */
export async function POST(request) {
  return withAdmin(request, async () => {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return Response.json({ error: "Choose a file to upload." }, { status: 400 });
    if (file.size > MAX_UPLOAD_BYTES) return Response.json({ error: "That file is larger than 10 MB." }, { status: 413 });

    const bytes = Buffer.from(await file.arrayBuffer());
    const now = new Date();
    const folder = [String(now.getUTCFullYear()), String(now.getUTCMonth() + 1).padStart(2, "0")];
    const id = randomBytes(9).toString("base64url").replace(/[^A-Za-z0-9]/g, "x");
    const directory = path.join(dataDir(), "media", ...folder);
    await mkdir(directory, { recursive: true });

    if (bytes.subarray(0, 5).toString("latin1") === "%PDF-") {
      const name = `${id}.pdf`;
      await writeFile(path.join(directory, name), bytes);
      return Response.json({ src: `/media/${folder.join("/")}/${name}`, kind: "pdf" }, { status: 201 });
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
    const name = `${id}.webp`;
    await writeFile(path.join(directory, name), output.data);
    return Response.json(
      { src: `/media/${folder.join("/")}/${name}`, kind: "image", width: output.info.width, height: output.info.height },
      { status: 201 },
    );
  });
}
