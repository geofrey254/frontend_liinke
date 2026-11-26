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
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/* ------------------------------ Internals --------------------------------- */

async function parseError(res: Response): Promise<ApiError> {
  let message = "Something went wrong. Please try again.";
  let code: string | undefined;

  try {
    const data = await res.json();
    const detail = data?.detail ?? data?.error;

    if (typeof detail === "string") {
      message = detail;
    } else if (Array.isArray(detail) && detail[0]?.msg) {
      message = detail[0].msg;
    } else if (detail && typeof detail === "object") {
      message = detail.message ?? detail.msg ?? message;
      code = detail.code;
    }
  } catch {
    // Keep the safe fallback for non-JSON error responses.
  }

  return new ApiError(res.status, message, code);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = path.startsWith("/api/") ? path : `${BASE_URL}${path}`;
  const res = await fetch(url, {
    credentials: "include",
    ...init,
  });
  if (!res.ok) throw await parseError(res);
  return res.json() as Promise<T>;
}

/* ------------------------------ Endpoints --------------------------------- */

/** Creates the organization. Throws ApiError(409) if the slug already exists. */
export async function createOrganization(
  payload: CreateOrganizationPayload,
): Promise<OrganizationResponse> {
  const result = await request<{ data: OrganizationResponse }>(
    "/api/organization/me",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    },
  );

  return result.data;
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
    `/api/organization/slug-availability?slug=${encodeURIComponent(slug)}`,
    { signal, cache: "no-store" },
  );

  if (typeof data.available !== "boolean") {
    throw new ApiError(
      502,
      "The server returned an invalid availability response.",
    );
  }

  return data.available;
}
