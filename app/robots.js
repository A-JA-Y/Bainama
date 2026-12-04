import { absoluteUrl } from "@/lib/seo";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/shortlist"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
