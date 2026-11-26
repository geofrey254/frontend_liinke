import AppShell from "@/components/layouts/app-shell/AppShell";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { OrganizationProvider } from "@/components/layouts/dashboard/organization-provider";

export default async function AppLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ organizationSlug: string }>;
}>) {
  const { organizationSlug } = await params;
  const currentOrganization = await getCurrentOrganization(organizationSlug);

  return (
    <OrganizationProvider
      initialOrganization={currentOrganization}
      organizationSlug={organizationSlug}
    >
      <AppShell>{children}</AppShell>
    </OrganizationProvider>
  );
}
