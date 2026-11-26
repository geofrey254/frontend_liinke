import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/auth";
import {
  CurrentOrganization,
  CurrentOrganizationSchema,
} from "@/lib/schemas/organization-schema";

export async function getCurrentOrganization(
  organizationSlug: string,
): Promise<CurrentOrganization> {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;

  if (!session || !accessToken) {
    redirect("/login");
  }

  const backendUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

  if (!backendUrl) {
    throw new Error("BACKEND_API_URL is not configured");
  }

  const response = await fetch(`${backendUrl}/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "X-Organization-Slug": organizationSlug,
    },
    cache: "no-store",
  });

  if (response.status === 404) {
    redirect("/onboarding");
  }

  if (response.status === 401) {
    // The backend rejected the token. Investigate the
    // authentication configuration before redirecting.
    throw new Error("FastAPI rejected the access token (401 Unauthorized)");
  }

  // if error 500, redirect to server error page
  if (response.status === 500) {
    redirect("/server-error");
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch organization: ${response.status}`);
  }

  const data: unknown = await response.json();

  return CurrentOrganizationSchema.parse(data);
}
