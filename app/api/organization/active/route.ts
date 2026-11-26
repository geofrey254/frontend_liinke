import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { authOptions } from "@/auth";
import { ACTIVE_ORGANIZATION_COOKIE } from "@/lib/server/active-organization";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;

  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const slug =
    typeof body?.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json(
      { error: "A valid organization slug is required." },
      { status: 400 },
    );
  }

  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backendUrl) {
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  }

  // Verify membership with the backend before changing the active workspace cookie.
  const response = await fetch(`${backendUrl}/me/memberships`, {
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    return NextResponse.json(
      {
        error:
          result?.detail ??
          result?.error ??
          "Unable to verify organization access.",
      },
      { status: response.status },
    );
  }

  type MembershipItem = {
    status?: string;
    organization?: { slug?: string; is_active?: boolean };
  };
  const membership = Array.isArray(result)
    ? (result as MembershipItem[]).find(
        (item) =>
          item.status === "active" &&
          item.organization?.is_active !== false &&
          item.organization?.slug === slug,
      )
    : null;

  if (!membership) {
    return NextResponse.json(
      { error: "You do not have active access to this organization." },
      { status: 403 },
    );
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ORGANIZATION_COOKIE, slug, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return NextResponse.json({ message: "Active organization updated.", slug });
}
