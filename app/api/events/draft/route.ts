import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { CreateEventSchema } from "@/lib/schemas/event-schema";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  const accessToken = session?.accessToken;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Unauthorized. Access token is missing." },
      { status: 401 },
    );
  }

  const body = await req.json();

  const result = CreateEventSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        error: "Invalid request body",
        details: result.error.format(),
      },
      { status: 400 },
    );
  }

  // 4. Get backend URL
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

  if (!backendUrl) {
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  }

  const response = await fetch(`${backendUrl}/events`, {
    method: "POST",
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
          "Failed to create event.",
      },
      { status: response.status },
    );
  }

  return NextResponse.json(
    {
      message: "Event created successfully.",
      data: responseData,
    },
    { status: 201 },
  );
}
