import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;
  if (!accessToken)
    return NextResponse.json(
      { error: "Please sign in to accept this invitation." },
      { status: 401 },
    );
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backendUrl)
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  const body = await request.json().catch(() => null);
  if (!body || typeof body.token !== "string" || !body.token)
    return NextResponse.json(
      { error: "Invitation token is required." },
      { status: 400 },
    );
  const response = await fetch(
    `${backendUrl}/invitations/accept?token=${encodeURIComponent(body.token)}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    },
  );
  const data = await response.json().catch(() => null);
  if (!response.ok)
    return NextResponse.json(
      { error: data?.detail ?? "Could not accept invitation." },
      { status: response.status },
    );
  return NextResponse.json({ data });
}
