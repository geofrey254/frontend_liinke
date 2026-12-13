import { authOptions } from "@/auth";
import LandingPage from "@/components/layouts/LandingPage";
import { ACTIVE_ORGANIZATION_COOKIE } from "@/lib/server/active-organization";
import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.accessToken) {
    const cookieStore = await cookies();
    const organizationSlug = cookieStore.get(
      ACTIVE_ORGANIZATION_COOKIE,
    )?.value;

    redirect(
      organizationSlug
        ? `/${encodeURIComponent(organizationSlug)}/dashboard`
        : "/select-organization",
    );
  }

  return (
    <main className="flex-1">
      <LandingPage />
    </main>
  );
}
