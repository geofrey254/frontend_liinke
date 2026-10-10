import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const backendUrl = process.env.BACKEND_API_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { error: "Backend API URL is not configured." },
        { status: 500 },
      );
    }

    const response = await fetch(`${backendUrl}/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: body.full_name,
        email: body.email,
        password: body.password,
      }),
    });

    const text = await response.text();

    let result: Record<string, unknown> = {};

    if (text.trim()) {
      try {
        const parsed: unknown = JSON.parse(text);

        if (
          parsed !== null &&
          typeof parsed === "object" &&
          !Array.isArray(parsed)
        ) {
          result = parsed as Record<string, unknown>;
        } else {
          result = { message: parsed };
        }
      } catch {
        result = response.ok ? { message: text } : { error: text };
      }
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            result.error ??
            result.detail ??
            result.message ??
            "Sign-up failed. Please try again.",
        },
        { status: response.status },
      );
    }

    return NextResponse.json(
      {
        ...result,
        message: result.message ?? "Account created successfully.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Signup API error:", error);

    return NextResponse.json(
      { error: "Unable to process sign-up. Please try again." },
      { status: 500 },
    );
  }
}
