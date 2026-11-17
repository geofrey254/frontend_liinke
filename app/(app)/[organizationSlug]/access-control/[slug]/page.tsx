import AccessControl from "@/components/layouts/dashboard/accessControl/EventAccess/AccessControl";

export default async function EventAccessControlPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <AccessControl slug={slug} />;
}
