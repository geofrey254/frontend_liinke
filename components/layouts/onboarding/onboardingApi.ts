/**
 * API layer for onboarding. Mirrors the backend `Organization` model.
 * Adjust BASE_URL and the endpoint paths below to match your FastAPI routes.
 */

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "";

/* ------------------------------- Types ------------------------------------ */

/** Body accepted by POST /organizations */
export interface CreateOrganizationPayload {
  name: string; // max 200
  slug: string; // max 100, unique
  category: string | null; // max 100
  website_url: string | null; // max 500
  timezone: string; // max 64, IANA name, e.g. "Africa/Nairobi"
}

/** Organization as returned by the API */
export interface OrganizationResponse {
  id: number;
  name: string;
  slug: string;
  category: string | null;
  website_url: string | null;
  logo_url: string | null;
  timezone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/* ------------------------------ Internals --------------------------------- */

async function parseError(res: Response): Promise<ApiError> {
  let message = "Something went wrong. Please try again.";
  try {
    const data = await res.json();
    // FastAPI returns { detail: string } or { detail: [{ msg, loc, ... }] }
    if (typeof data?.detail === "string") message = data.detail;
    else if (Array.isArray(data?.detail) && data.detail[0]?.msg)
      message = data.detail[0].msg;
  } catch {
    /* non-JSON error body */
  }
  return new ApiError(res.status, message);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    ...init,
  });
  if (!res.ok) throw await parseError(res);
  return res.json() as Promise<T>;
}

/* ------------------------------ Endpoints --------------------------------- */

/** Creates the organization. Throws ApiError(409) if the slug already exists. */
export function createOrganization(payload: CreateOrganizationPayload) {
  return request<OrganizationResponse>("/organization/me", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include",
  });
}

/**
 * Uploads the logo after the organization exists. The backend should store the
 * file, set `logo_url` and return the updated organization.
 */
export function uploadOrganizationLogo(organizationId: number, file: File) {
  const body = new FormData();
  body.append("file", file);
  return request<OrganizationResponse>(
    `/organizations/${organizationId}/logo`,
    {
      method: "POST",
      body,
    },
  );
}

/** Live availability check used while the user types a slug. */
export async function checkSlugAvailability(
  slug: string,
  signal?: AbortSignal,
): Promise<boolean> {
  const data = await request<{ available: boolean }>(
    `/organizations/slug-available?slug=${encodeURIComponent(slug)}`,
    { signal },
  );
  return data.available;
}
