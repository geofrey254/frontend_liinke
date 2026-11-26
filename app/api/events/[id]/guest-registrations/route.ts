import { backendRequest } from "@/lib/server-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return backendRequest(`/events/${id}/guest-registrations`);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return backendRequest(`/events/${id}/guest-registrations`, {
    method: "POST",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
    },
    body: await request.text(),
  });
}
