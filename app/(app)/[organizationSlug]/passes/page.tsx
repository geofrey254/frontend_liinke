import PassManager from "@/components/layouts/dashboard/passes/PassManager";

export default async function PassesPage({ params }: { params: Promise<{ organizationSlug: string }> }) {
  const { organizationSlug } = await params;
  void organizationSlug;
  return <PassManager />;
}
