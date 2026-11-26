"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { CurrentOrganization } from "@/lib/schemas/organization-schema";
import Link from "next/link";

const OrganizationContext = createContext<CurrentOrganization | null>(null);

export function OrganizationProvider({
  children,
  initialOrganization,
  organizationSlug,
}: {
  children: ReactNode;
  initialOrganization: CurrentOrganization;
  organizationSlug: string;
}) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function setActiveOrganization() {
      try {
        const response = await fetch("/api/organization/active", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: organizationSlug }),
          cache: "no-store",
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(
            result?.error ?? "Unable to select this organization.",
          );
        }
        if (!cancelled) setReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to select this organization.",
          );
        }
      }
    }

    setActiveOrganization();
    return () => {
      cancelled = true;
    };
  }, [organizationSlug]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-lg font-semibold">Unable to open this workspace</h1>
        <p className="mt-2 text-sm text-black/60">{error}</p>
        <Link
          href="/select-organization"
          className="mt-4 inline-block text-teal-700 underline"
        >
          Select another organization
        </Link>
      </div>
    );
  }

  if (!ready) {
    return <div className="p-8 text-sm text-black/60">Loading workspace…</div>;
  }

  return (
    <OrganizationContext.Provider value={initialOrganization}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const organization = useContext(OrganizationContext);
  if (organization === null) {
    throw new Error(
      "useOrganization must be used within an OrganizationProvider",
    );
  }
  return organization;
}
