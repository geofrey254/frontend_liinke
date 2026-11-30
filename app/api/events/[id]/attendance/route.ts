import { backendRequest } from "@/lib/server-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const query = new URL(request.url).search;
  return backendRequest(`/events/${id}/attendance${query}`);
}
