import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { UpdateEventSchema } from "@/lib/schemas/event-schema";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Unauthorized. Access token is missing." },
      { status: 401 },
    );
  }

  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Invalid event ID." }, { status: 400 });
  }

  const result = UpdateEventSchema.safeParse(await req.json());
  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid request body", details: result.error.format() },
      { status: 400 },
    );
  }

  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backendUrl) {
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  }

  const response = await fetch(`${backendUrl}/events/${id}`, {
    method: "PATCH",
    headers: {
      ...(await getActiveOrganizationHeaders()),
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(result.data),
    cache: "no-store",
  });
  const responseData = await response.json().catch(() => null);

  if (!response.ok) {
    return NextResponse.json(
      {
        error:
          responseData?.detail ??
          responseData?.error ??
          "Failed to update event.",
      },
      { status: response.status },
    );
  }

  return NextResponse.json({
    message: "Event updated successfully.",
    data: responseData,
  });
}
