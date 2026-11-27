import { backendRequest } from "@/lib/server-api";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

export async function GET(request: Request) {
  const query = new URL(request.url).search;
  return backendRequest(`/guests${query}`);
}

export async function POST(request: Request) {
  return backendRequest("/guests", {
    method: "POST",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
    },
    body: await request.text(),
  });
}
