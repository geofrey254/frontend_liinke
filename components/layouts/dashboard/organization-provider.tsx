"use client";

import { createContext, useContext, type ReactNode } from "react";
import { CurrentOrganization } from "@/lib/schemas/organization-schema";

const OrganizationContext = createContext<CurrentOrganization | null>(null);

export function OrganizationProvider({
  children,
  initialOrganization,
}: {
  children: ReactNode;
  initialOrganization: CurrentOrganization;
}) {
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
