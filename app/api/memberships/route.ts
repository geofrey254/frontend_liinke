import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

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
  const response = await fetch(`${backendUrl}/me/memberships`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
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
      message: "Organizations fetched successfully.",
      data: responseData,
    },
    { status: 200 },
  );
}
