"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Organization } from "@/lib/schemas/organization-schema";

interface Membership {
  id: number;
  organization_id: number;
  user_id: number;
  role: string;
  organization: Organization;
}

interface MembershipResponse {
  message: string;
  data: Membership[];
}

export default function SelectOrganizationPage() {
  const { status } = useSession();
  const router = useRouter();

  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }

    if (status === "authenticated") {
      fetchMemberships();
    }
  }, [status, router]);

  async function fetchMemberships() {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/memberships", {
        method: "GET",
        cache: "no-store",
      });

      const result: MembershipResponse = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || "Failed to fetch organizations.");
      }

      setMemberships(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function selectOrganization(slug: string) {
    router.push(`/${slug}/dashboard`);
  }

  if (status === "loading" || loading) {
    return <div>Loading organizations...</div>;
  }

  if (error) {
    return (
      <div>
        <h1>Unable to load organizations</h1>
        <p>{error}</p>
        <button onClick={fetchMemberships}>Try again</button>
      </div>
    );
  }

  if (memberships.length === 0) {
    return (
      <div>
        <h1>No organizations found</h1>
        <p>You are not currently a member of any organization.</p>
        <button onClick={() => router.push("/organizations/create")}>
          Create an organization
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-auto bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Select an organization</h1>

        <p className="mt-2 text-gray-500">
          Choose an organization to continue to your dashboard.
        </p>

        <div className="mt-8 grid gap-4">
          {memberships.map((membership) => (
            <button
              key={membership.id}
              onClick={() => selectOrganization(membership.organization.slug)}
              className="flex items-center cursor-pointer hover:scale-105 justify-between rounded-lg border bg-white p-5 text-left hover:border-teal-500 hover:shadow-sm"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  {membership.organization.name}
                </span>
                <span className="mt-1 inline-block border border-black/15 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-black/60 transition-colors group-hover:border-teal-500 group-hover:text-teal-600">
                  {membership.role}
                </span>
              </span>

              <span
                aria-hidden
                className="text-xl text-black/30 transition-all duration-200 group-hover:translate-x-1 group-hover:text-teal-500"
              >
                →
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
