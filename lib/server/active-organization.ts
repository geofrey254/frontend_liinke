import "server-only";

import { cookies } from "next/headers";

export const ACTIVE_ORGANIZATION_COOKIE = "liinke_active_organization";

/** Forward the selected workspace context to organization-scoped backend APIs. */
export async function getActiveOrganizationHeaders(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  const slug = cookieStore.get(ACTIVE_ORGANIZATION_COOKIE)?.value;

  return slug ? { "X-Organization-Slug": slug } : {};
}
