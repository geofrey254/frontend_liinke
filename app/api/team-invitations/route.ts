import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

async function getAuth() {
  const session = await getServerSession(authOptions);
  const token = session?.accessToken;
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!token)
    return {
      error: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
    };
  if (!backendUrl)
    return {
      error: NextResponse.json(
        { error: "Backend API URL is not configured." },
        { status: 500 },
      ),
    };
  return { token, backendUrl };
}

export async function GET() {
  const auth = await getAuth();
  if ("error" in auth) return auth.error;
  const response = await fetch(`${auth.backendUrl}/me/invitations`, {
    headers: {
      Authorization: `Bearer ${auth.token}`,
      ...(await getActiveOrganizationHeaders()),
    },
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    return NextResponse.json(
      { error: data?.detail ?? "Could not load invitations." },
      { status: response.status },
    );
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const auth = await getAuth();
  if ("error" in auth) return auth.error;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.email !== "string" || !body.email.trim()) {
    return NextResponse.json(
      { error: "A valid email address is required." },
      { status: 400 },
    );
  }
  const response = await fetch(`${auth.backendUrl}/me/invitations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.token}`,
      ...(await getActiveOrganizationHeaders()),
    },
    body: JSON.stringify({
      email: body.email.trim(),
      role: body.role ?? "member",
    }),
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    return NextResponse.json(
      { error: data?.detail ?? "Could not send invitation." },
      { status: response.status },
    );
  return NextResponse.json({ data }, { status: 201 });
}
