import { NextResponse } from "next/server";
import { adminCookieName, createAdminSession, isAdminPasswordValid } from "@/lib/admin-auth";

export async function POST(request) {
  if (!process.env.BAINAMA_ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "Admin login is not configured. Set BAINAMA_ADMIN_PASSWORD on the server." },
      { status: 503 },
    );
  }

  try {
    const { password } = await request.json();
    if (!isAdminPasswordValid(password)) {
      return NextResponse.json({ error: "The password is incorrect." }, { status: 401 });
    }

    const session = createAdminSession();
    const response = NextResponse.json({ success: true });
    response.cookies.set(adminCookieName, session.value, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: session.maxAge,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in." }, { status: 400 });
  }
}
