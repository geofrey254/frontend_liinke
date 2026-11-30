import { backendRequest } from "@/lib/server-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ error: "Invalid event ID." }, { status: 400 });
  }
  return backendRequest(`/events/${id}/attendance/dashboard`);
}
