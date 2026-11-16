import { backendRequest } from "@/lib/server-api";

export async function POST(request: Request) {
  const formData = await request.formData();
  const eventId = new URL(request.url).searchParams.get("event_id");
  const file = formData.get("file");
  if (!eventId || !(file instanceof File)) {
    return Response.json({ error: "An event_id and file are required." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return Response.json({ error: "The file must be 10 MB or smaller." }, { status: 413 });
  }
  const payload = new FormData();
  payload.append("file", file);
  return backendRequest(`/guest-imports?event_id=${encodeURIComponent(eventId)}`, {
    method: "POST",
    body: payload,
  });
}
