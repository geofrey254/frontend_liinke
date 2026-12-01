import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getActiveOrganizationHeaders } from "@/lib/server/active-organization";

async function getBackendContext() {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;
  if (!accessToken) {
    return {
      error: NextResponse.json({ error: "Unauthorized." }, { status: 401 }),
    };
  }

  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backendUrl) {
    return {
      error: NextResponse.json(
        { error: "Backend API URL is not configured." },
        { status: 500 },
      ),
    };
  }

  return { accessToken, backendUrl };
}

export async function POST(request: Request) {
  const context = await getBackendContext();
  if ("error" in context) return context.error;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Choose a logo image to upload." },
      { status: 400 },
    );
  }

  const response = await fetch(`${context.backendUrl}/me/logo`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${context.accessToken}`,
      ...(await getActiveOrganizationHeaders()),
    },
    body: formData!,
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json(
      { error: data?.detail ?? data?.error ?? "Logo upload failed." },
      { status: response.status },
    );
  }

  return NextResponse.json(
    { message: "Organization logo uploaded.", data },
    { status: 200 },
  );
}

export async function DELETE() {
  const context = await getBackendContext();
  if ("error" in context) return context.error;

  const response = await fetch(`${context.backendUrl}/me/logo`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${context.accessToken}`,
      ...(await getActiveOrganizationHeaders()),
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json(
      { error: data?.detail ?? data?.error ?? "Logo removal failed." },
      { status: response.status },
    );
  }

  return NextResponse.json(
    { message: "Organization logo removed.", data },
    { status: 200 },
  );
}
