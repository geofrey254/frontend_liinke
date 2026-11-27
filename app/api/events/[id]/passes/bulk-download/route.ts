import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/auth";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Invalid event ID." }, { status: 400 });
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const backend = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backend) return NextResponse.json({ error: "Backend API URL is not configured." }, { status: 500 });
  const response = await fetch(`${backend}/events/${id}/passes/bulk-download`, { method: "POST", headers: { ...(await getActiveOrganizationHeaders()), Authorization: `Bearer ${session.accessToken}` }, cache: "no-store" });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    return NextResponse.json({ error: data?.detail ?? "Could not download passes." }, { status: response.status });
  }
  return new NextResponse(await response.arrayBuffer(), { status: 200, headers: { "Content-Type": "application/zip", "Content-Disposition": response.headers.get("Content-Disposition") ?? `attachment; filename=event-${id}-passes.zip`, "Cache-Control": "private, no-store" } });
}
