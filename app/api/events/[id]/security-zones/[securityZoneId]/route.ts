import { backendRequest } from "@/lib/server-api";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

type RouteContext = {
  params: Promise<{
    id: string;
    securityZoneId: string;
  }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id, securityZoneId } = await params;

  const body = await request.json();
  try {
    const response = await backendRequest(
      `/events/${id}/security-zones/${securityZoneId}`,
      {
        method: "PATCH",
        headers: {
          ...(await getActiveOrganizationHeaders()),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    console.log("Backend response:", response.status);

    return response;
  } catch (error) {
    console.error("Backend proxy error:", error);

    return Response.json(
      { detail: "Failed to communicate with backend." },
      { status: 502 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id, securityZoneId } = await params;

  return backendRequest(`/events/${id}/security-zones/${securityZoneId}`, {
    method: "DELETE",
  });
}
