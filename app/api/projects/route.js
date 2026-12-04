import { NextResponse } from "next/server";
import { getProjects } from "@/lib/projects";

/** GET /api/projects?slugs=a,b,c — card data for the shortlist page. */
export async function GET(request) {
  const slugs = (request.nextUrl.searchParams.get("slugs") || "")
    .split(",")
    .map((slug) => slug.trim())
    .filter((slug) => /^[a-z0-9-]{1,100}$/.test(slug))
    .slice(0, 100);
  const wanted = new Set(slugs);
  const projects = (await getProjects())
    .filter((project) => wanted.has(project.slug))
    .map(({ slug, name, status, featured, locality, city, typology, propertyType, possession, price, images }) => ({
      slug,
      name,
      status,
      featured,
      locality,
      city,
      typology,
      propertyType,
      possession,
      price: { display: price?.display || "" },
      images: { hero: images?.hero || "" },
    }));
  return NextResponse.json({ projects }, { headers: { "Cache-Control": "no-store" } });
}
