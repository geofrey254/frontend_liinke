import {
  ACTIVE_ORGANIZATION_COOKIE,
  getActiveOrganizationHeaders,
} from "@/lib/server/active-organization";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { CreateOrganizationSchema } from "@/lib/schemas/organization-schema";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  const accessToken = session?.accessToken;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Unauthorized. Access token is missing." },
      { status: 401 },
    );
  }

  // 3. Validate request body
  const body = await req.json();

  const result = CreateOrganizationSchema.safeParse(body);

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

  // 5. Forward the access token to FastAPI
  const response = await fetch(`${backendUrl}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(result.data),
    cache: "no-store",
  });

  // 6. Read backend response
  const responseData = await response.json().catch(() => null);

  if (!response.ok) {
    return NextResponse.json(
      {
        error:
          responseData?.detail ??
          responseData?.error ??
          "Failed to create organization.",
      },
      { status: response.status },
    );
  }

  const nextResponse = NextResponse.json(
    {
      message: "Organization created successfully.",
      data: responseData,
    },
    { status: 201 },
  );

  if (typeof responseData?.slug === "string" && responseData.slug) {
    nextResponse.cookies.set(ACTIVE_ORGANIZATION_COOKIE, responseData.slug, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return nextResponse;
}

export async function GET() {
  const session = await getServerSession(authOptions);

  const accessToken = session?.accessToken;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Unauthorized. Access token is missing." },
      { status: 401 },
    );
  }

  // 3. Get backend URL
  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

  if (!backendUrl) {
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  }

  // 4. Forward the access token to FastAPI
  const response = await fetch(`${backendUrl}/organization/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(await getActiveOrganizationHeaders()),
    },
    cache: "no-store",
  });

  // 5. Read backend response
  const responseData = await response.json().catch(() => null);

  if (!response.ok) {
    return NextResponse.json(
      {
        error:
          responseData?.detail ??
          responseData?.error ??
          "Failed to fetch organization.",
      },
      { status: response.status },
    );
  }

  return NextResponse.json(
    {
      message: "Organization fetched successfully.",
      data: responseData,
    },
    { status: 200 },
  );
}
