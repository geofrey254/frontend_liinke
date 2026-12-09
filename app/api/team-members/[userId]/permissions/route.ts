import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

export async function PATCH(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const session = await getServerSession(authOptions);
  const token = session?.accessToken;
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!token) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!backendUrl) return NextResponse.json({ error: "Backend API URL is not configured." }, { status: 500 });
  const { userId } = await params;
  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.permissions) || body.permissions.some((item: unknown) => typeof item !== "string")) {
    return NextResponse.json({ error: "A valid permissions list is required." }, { status: 400 });
  }
  const response = await fetch(`${backendUrl}/me/members/${encodeURIComponent(userId)}/permissions`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(await getActiveOrganizationHeaders()) },
    body: JSON.stringify(body), cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) return NextResponse.json({ error: data?.detail ?? "Could not update permissions." }, { status: response.status });
  return NextResponse.json({ data });
}
