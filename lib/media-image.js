import "server-only";
import sharp from "sharp";

const MAX_SIDE = 2000;
const open = (bytes) => sharp(bytes, { limitInputPixels: 120_000_000 });

/**
 * Prepare an image for the site: decoded, auto-rotated, at most 2000 px on its longer side,
 * saved as WebP without metadata (so phone GPS data never reaches the site).
 * Used by the admin upload and by the listing import. Throws when the bytes are not an image sharp can read.
 *
 * `keepWebp`: a WebP that already is all of the above is returned as it is, after decoding it once
 * to be sure it is whole. Compressing it a second time would only cost quality.
 */
export async function toWebImage(bytes, { quality = 80, keepWebp = false } = {}) {
  if (keepWebp) {
    const meta = await open(bytes).metadata();
    const bare = !meta.exif && !meta.icc && !meta.xmp && !meta.iptc && !meta.orientation && (meta.pages || 1) === 1;
    if (meta.format === "webp" && bare && meta.width <= MAX_SIDE && meta.height <= MAX_SIDE) {
      await open(bytes).stats(); // reads every pixel: a cut-off file fails here, not on the site
      return { body: Buffer.from(bytes), contentType: "image/webp", extension: "webp", width: meta.width, height: meta.height };
    }
  }
  const { data, info } = await open(bytes)
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });
  return { body: data, contentType: "image/webp", extension: "webp", width: info.width, height: info.height };
}
