import { backendRequest } from "@/lib/server-api";

type RouteContext = {
  params: Promise<{
    id: string;
    accessLevelId: string;
    zoneId: string;
  }>;
};

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id, accessLevelId, zoneId } = await params;

  return backendRequest(
    `/events/${id}/access-level-zones/${accessLevelId}/${zoneId}`,
    {
      method: "DELETE",
    },
  );
}
