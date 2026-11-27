import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

export async function GET() {
  const session = await getServerSession(authOptions);
  const token = session?.accessToken;
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!token)
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!backendUrl)
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  const response = await fetch(`${backendUrl}/me/members`, {
    headers: {
      Authorization: `Bearer ${token}`,
      ...(await getActiveOrganizationHeaders()),
    },
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    return NextResponse.json(
      { error: data?.detail ?? "Could not load team members." },
      { status: response.status },
    );
  return NextResponse.json({ data });
}
