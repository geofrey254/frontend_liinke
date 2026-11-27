import { backendRequest } from "@/lib/server-api";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ batchId: string; action: string[] }> },
) {
  const { batchId, action } = await params;
  const query = new URL(request.url).search;
  return backendRequest(
    `/guest-imports/${batchId}/${action.join("/")}${query}`,
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ batchId: string; action: string[] }> },
) {
  const { batchId, action } = await params;
  return backendRequest(`/guest-imports/${batchId}/${action.join("/")}`, {
    method: "POST",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
    },
    body: await request.text(),
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ batchId: string; action: string[] }> },
) {
  const { batchId, action } = await params;
  return backendRequest(`/guest-imports/${batchId}/${action.join("/")}`, {
    method: "PATCH",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
    },
    body: await request.text(),
  });
}
