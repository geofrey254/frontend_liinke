import { backendRequest } from "@/lib/server-api";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return backendRequest(`/events/${id}/access-levels`);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  return backendRequest(`/events/${id}/access-levels`, {
    method: "POST",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
