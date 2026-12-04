import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getProperties, saveProperties, slugify, validateProperty } from "@/lib/properties";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getProperties(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = validateProperty(body);
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });

    const properties = await getProperties();
    let slug = slugify(result.property.name);
    if (!slug) return NextResponse.json({ error: "Enter a valid project name." }, { status: 400 });

    const baseSlug = slug;
    let suffix = 2;
    while (properties.some((property) => property.slug === slug)) slug = `${baseSlug}-${suffix++}`;

    const property = { ...result.property, slug };
    properties.unshift(property);
    await saveProperties(properties);
    return NextResponse.json(property, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to save this property." }, { status: 400 });
  }
}
