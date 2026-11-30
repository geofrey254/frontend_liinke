import { backendRequest } from "@/lib/server-api";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ error: "Invalid event ID." }, { status: 400 });
  }

  const body = await req.text();
  return backendRequest(`/events/${id}/scans/validate`, {
    method: "POST",
    body,
    headers: { "Content-Type": "application/json" },
  });
}
