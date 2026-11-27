import { authOptions } from "@/auth";
import AccessControl from "@/components/layouts/dashboard/accessControl/EventAccess/AccessControl";
import { getEventBySlug } from "@/lib/api/events";
import { getServerSession } from "next-auth/next";
import { notFound, redirect } from "next/navigation";

export default async function EventAccessControlPage({
  params,
}: {
  params: Promise<{ organizationSlug: string; slug: string }>;
}) {
  const { organizationSlug, slug } = await params;
  // 1. Retrieve authenticated session
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;

  // 2. Check authentication
  if (!accessToken) {
    redirect("/registration");
  }

  // 3. Retrieve event using its slug
  let event;

  try {
    event = await getEventBySlug(slug, accessToken, organizationSlug);
  } catch {
    notFound();
  }

  // 4. Pass event data to the component
  return <AccessControl event={event} organizationSlug={organizationSlug} />;
}
