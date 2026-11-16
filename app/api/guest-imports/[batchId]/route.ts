import { backendRequest } from "@/lib/server-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ batchId: string }> },
) {
  const { batchId } = await params;
  return backendRequest(`/guest-imports/${batchId}`);
}
