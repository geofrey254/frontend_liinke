import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backendUrl)
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  const token = new URL(request.url).searchParams.get("token");
  if (!token)
    return NextResponse.json(
      { error: "Invitation token is required." },
      { status: 400 },
    );
  const response = await fetch(
    `${backendUrl}/invitations/lookup?token=${encodeURIComponent(token)}`,
    { cache: "no-store" },
  );
  const data = await response.json().catch(() => null);
  if (!response.ok)
    return NextResponse.json(
      { error: data?.detail ?? "Invitation not found." },
      { status: response.status },
    );
  return NextResponse.json({ data });
}
