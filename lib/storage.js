import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { dataDir } from "@/lib/store";

/**
 * Where uploaded images and PDFs go.
 *
 * With S3_BUCKET set, files are uploaded to Amazon S3 and the page stores the file's
 * public URL. Without it they are written under BAINAMA_DATA_DIR/media (fine for local
 * development) and served by the /media route.
 *
 *   S3_BUCKET             bucket name                       (turns S3 on)
 *   AWS_REGION            e.g. ap-south-1
 *   AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY
 *                         an IAM user limited to PutObject on the bucket. Leave both out to use
 *                         an instance role instead.
 *   S3_PUBLIC_URL         where the browser loads files from: your CloudFront domain, or
 *                         https://<bucket>.s3.<region>.amazonaws.com
 *   S3_KEY_PREFIX         folder inside the bucket (default "media")
 *   S3_ENDPOINT           only for S3-compatible stores such as Cloudflare R2 or MinIO
 */
export function s3Configured() {
  return Boolean(process.env.S3_BUCKET);
}

/** Public base URL of the bucket, without a trailing slash. */
export function s3PublicBase() {
  const configured = (process.env.S3_PUBLIC_URL || "").trim().replace(/\/+$/, "");
  if (configured) return configured;
  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "us-east-1";
  return `https://${process.env.S3_BUCKET}.s3.${region}.amazonaws.com`;
}

let client;
function s3() {
  client ||= new S3Client({
    region: process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "us-east-1",
    ...(process.env.S3_ENDPOINT ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true } : {}),
    // Credentials come from AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY, or the server's IAM role.
  });
  return client;
}

/**
 * Save one uploaded file. `name` is like "2026/12/abc123.webp".
 * Returns the address to store in the database (a full URL for S3, "/media/..." locally).
 */
export async function saveMedia({ name, body, contentType }) {
  if (s3Configured()) {
    const prefix = (process.env.S3_KEY_PREFIX ?? "media").replace(/^\/+|\/+$/g, "");
    const key = prefix ? `${prefix}/${name}` : name;
    await s3().send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
        // File names are unique and never rewritten, so browsers and the CDN may cache for a year.
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return `${s3PublicBase()}/${key}`;
  }
  const file = path.join(dataDir(), "media", ...name.split("/"));
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
  return `/media/${name}`;
}
