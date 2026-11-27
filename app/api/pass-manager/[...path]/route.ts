import { backendRequest } from "@/lib/server-api";

async function forward(req: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const body = ["GET", "HEAD"].includes(req.method) ? undefined : await req.text();
  return backendRequest(`/${path.join("/")}`, {
    method: req.method,
    ...(body ? { body } : {}),
    headers: body ? { "Content-Type": req.headers.get("content-type") ?? "application/json" } : undefined,
  });
}
export const GET = forward;
export const POST = forward;
export const PUT = forward;
