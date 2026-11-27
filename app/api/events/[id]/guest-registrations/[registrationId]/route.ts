import { backendRequest } from "@/lib/server-api";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; registrationId: string }> },
) {
  const { id, registrationId } = await params;
  return backendRequest(`/events/${id}/guest-registrations/${registrationId}`, {
    method: "PATCH",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
    },
    body: await request.text(),
  });
}
