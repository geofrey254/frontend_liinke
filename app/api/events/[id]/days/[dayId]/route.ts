import { backendRequest } from "@/lib/server-api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; dayId: string }> }) {
  const { id, dayId } = await params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(dayId)) return Response.json({ error: "Invalid event day." }, { status: 400 });
  return backendRequest(`/events/${id}/days/${dayId}`, { method: "PATCH", body: await request.text(), headers: { "Content-Type": "application/json" } });
}
