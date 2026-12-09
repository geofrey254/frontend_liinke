import { backendRequest } from "@/lib/server-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ error: "Invalid event ID." }, { status: 400 });
  }
  const query = new URL(request.url).search;
  return backendRequest(`/events/${id}/attendance/dashboard${query}`);
}
