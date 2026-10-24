import AppShell from "@/components/layouts/app-shell/AppShell";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { OrganizationProvider } from "@/components/layouts/dashboard/organization-provider";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const currentOrganization = await getCurrentOrganization();

  return (
    <OrganizationProvider initialOrganization={currentOrganization}>
      <AppShell>{children}</AppShell>
    </OrganizationProvider>
  );
}
