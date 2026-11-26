import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Unauthorized. Access token is missing." },
      { status: 401 },
    );
  }

  const slug = new URL(req.url).searchParams.get("slug")?.trim().toLowerCase();

  if (!slug || slug.length < 3 || slug.length > 100 || !SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "Enter a valid workspace URL." },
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

  try {
    const response = await fetch(
      `${backendUrl}/slug-available?slug=${encodeURIComponent(slug)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
        signal: req.signal,
      },
    );

    const responseData = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            responseData?.detail ??
            "Unable to check workspace URL availability.",
        },
        { status: response.status },
      );
    }

    return NextResponse.json(responseData, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the server. Please try again." },
      { status: 503 },
    );
  }
}
