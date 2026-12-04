import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getProperties, saveProperties, validateProperty } from "@/lib/properties";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request, context) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    const properties = await getProperties();
    const index = properties.findIndex((property) => property.slug === slug);
    if (index === -1) return NextResponse.json({ error: "Property not found." }, { status: 404 });

    const body = await request.json();
    const result = validateProperty(body, properties[index]);
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });

    properties[index] = result.property;
    await saveProperties(properties);
    return NextResponse.json(result.property);
  } catch {
    return NextResponse.json({ error: "Unable to update this property." }, { status: 400 });
  }
}

export async function DELETE(request, context) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  const { slug } = await context.params;
  const properties = await getProperties();
  const filtered = properties.filter((property) => property.slug !== slug);
  if (filtered.length === properties.length) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  await saveProperties(filtered);
  return NextResponse.json({ success: true });
}
