import { backendRequest } from "@/lib/server-api";

type RouteContext = {
  params: Promise<{
    id: string;
    accessLevelId: string;
  }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id, accessLevelId } = await params;

  console.log("========== ACCESS LEVEL PATCH ==========");
  console.log("Event ID:", id);
  console.log("Access Level ID:", accessLevelId);

  const body = await request.json();

  console.log("Request body:", body);
  console.log("Backend URL:", `/events/${id}/access-levels/${accessLevelId}`);

  try {
    const response = await backendRequest(
      `/events/${id}/access-levels/${accessLevelId}`,
      {
        method: "PATCH",
        headers: {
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
  const { id, accessLevelId } = await params;

  return backendRequest(`/events/${id}/access-levels/${accessLevelId}`, {
    method: "DELETE",
  });
}
