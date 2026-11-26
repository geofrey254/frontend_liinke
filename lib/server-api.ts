import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/auth";

export async function backendRequest(
  path: string,
  init?: RequestInit,
): Promise<NextResponse> {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;
  if (!accessToken) {
    return NextResponse.json(
      { error: "Unauthorized. Access token is missing." },
      { status: 401 },
    );
  }

  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backendUrl) {
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(`${backendUrl}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
        ...(await getActiveOrganizationHeaders()),
        ...init?.headers,
      },
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);
    if (response.status === 204) {
      return new NextResponse(null, { status: 204 });
    }
    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data?.detail ??
            data?.error ??
            `Backend request failed (${response.status}).`,
          details: Array.isArray(data?.detail) ? data.detail : undefined,
        },
        { status: response.status },
      );
    }
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Backend request failed:", error);
    return NextResponse.json(
      { error: "Unable to reach the backend API." },
      { status: 502 },
    );
  }
}
