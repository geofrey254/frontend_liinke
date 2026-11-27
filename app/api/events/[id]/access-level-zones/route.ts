import { backendRequest } from "@/lib/server-api";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  return backendRequest(`/events/${id}/access-level-zones`);
}

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const body = await request.json();

  return backendRequest(`/events/${id}/access-level-zones`, {
    method: "POST",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
