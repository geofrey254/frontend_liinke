import AccessWorkspace from "@/components/layouts/dashboard/accessControl/AccessWorkSpace";

export default async function AccessControlPage({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;

  return <AccessWorkspace organizationSlug={organizationSlug} />;
}
