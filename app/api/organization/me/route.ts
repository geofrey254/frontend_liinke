import { NextResponse } from "next/server";
import { CreateOrganizationSchema } from "@/lib/organization-schema";

export async function POST(req: Request) {
  const body = await req.json();
  const cookie = req.headers.get("cookie") || "";

  const result = CreateOrganizationSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid request body", details: result.error.format() },
      { status: 400 },
    );
  }

  const backendUrl = process.env.BACKEND_API_URL;

  if (!backendUrl) {
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  }

  const response = await fetch(`${backendUrl}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify(result.data),
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Failed to create organization." },
      { status: response.status },
    );
  }

  const data = await response.json();
  return NextResponse.json(
    { message: "Organization created successfully.", data },
    { status: 201 },
  );
}
