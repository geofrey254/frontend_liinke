import EventsWorkspace from "@/components/layouts/dashboard/eventsTab/EventsWorkspace";

export default async function EventsPage({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;

  return <EventsWorkspace organizationSlug={organizationSlug} />;
}
