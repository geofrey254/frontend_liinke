import { type Event } from "@/lib/schemas/event-schema";

export async function getEventBySlug(
  slug: string,
  accessToken: string,
): Promise<Event> {
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

  if (!backendUrl) {
    throw new Error("Backend API URL is not configured.");
  }

  const response = await fetch(
    `${backendUrl}/events/slug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to retrieve event.");
  }

  return response.json();
}
