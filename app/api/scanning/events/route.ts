import { backendRequest } from "@/lib/server-api";

export async function GET() {
  return backendRequest("/scanning/events");
}
