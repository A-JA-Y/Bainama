import { absoluteUrl } from "@/lib/seo";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/shortlist", "/search"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
