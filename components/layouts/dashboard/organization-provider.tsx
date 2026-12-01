"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { CurrentOrganization } from "@/lib/schemas/organization-schema";
import Link from "next/link";

const OrganizationContext = createContext<CurrentOrganization | null>(null);
const OrganizationUpdateContext = createContext<
  ((organization: CurrentOrganization) => void) | null
>(null);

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
  const [organizationOverride, setOrganizationOverride] = useState<{
    source: CurrentOrganization;
    value: CurrentOrganization;
  } | null>(null);
  const organization =
    organizationOverride?.source === initialOrganization
      ? organizationOverride.value
      : initialOrganization;
  const setOrganization = useCallback(
    (value: CurrentOrganization) => {
      setOrganizationOverride({ source: initialOrganization, value });
    },
    [initialOrganization],
  );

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
    <OrganizationContext.Provider value={organization}>
      <OrganizationUpdateContext.Provider value={setOrganization}>
        {children}
      </OrganizationUpdateContext.Provider>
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

export function useUpdateOrganization() {
  const updateOrganization = useContext(OrganizationUpdateContext);
  if (updateOrganization === null) {
    throw new Error(
      "useUpdateOrganization must be used within an OrganizationProvider",
    );
  }
  return updateOrganization;
}
