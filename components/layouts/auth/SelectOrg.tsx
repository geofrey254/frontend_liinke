"use client";

import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  FiAlertCircle,
  FiBriefcase,
  FiChevronRight,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import { Organization } from "@/lib/schemas/organization-schema";

interface Membership {
  id: number;
  organization_id: number;
  user_id: number;
  role: string;
  organization: Organization;
}

interface MembershipResponse {
  message: string;
  data: Membership[];
}

const ROLE_STYLES: Record<string, string> = {
  owner: "bg-teal-50 text-teal-700 ring-teal-600/20",
  admin: "bg-black/[0.04] text-black/70 ring-black/10",
  member: "bg-white text-black/55 ring-black/10",
};

function formatRole(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

/* -------------------------------------------------------------------------- */
/*  Small building blocks                                                     */
/* -------------------------------------------------------------------------- */

function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-7">
      <h2 className="mb-3 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black">
        {title}
      </h2>
      <p className="text-sm leading-[1.7] text-black/55">{description}</p>
    </div>
  );
}

function OrgAvatar({ org }: { org: Organization }) {
  const [failed, setFailed] = useState(false);

  if (org.logo_url && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={org.logo_url}
        alt=""
        onError={() => setFailed(true)}
        className="size-11 shrink-0 rounded-xl border border-black/10 bg-white object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden
      className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-sm font-bold text-teal-700"
    >
      {getInitials(org.name)}
    </span>
  );
}

function PrimaryButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
    >
      {children}
    </button>
  );
}

function StateMessage({
  tone = "teal",
  title,
  description,
  action,
}: {
  tone?: "teal" | "red";
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div role={tone === "red" ? "alert" : undefined}>
      <PageHeader title={title} description={description} />
      {action}
    </div>
  );
}

function LoadingState() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading your organizations</span>
      <div className="mb-7 space-y-3" aria-hidden>
        <div className="h-9 w-3/4 animate-pulse rounded-lg bg-black/[0.06]" />
        <div className="h-4 w-1/2 animate-pulse rounded-md bg-black/[0.04]" />
      </div>
      <div
        aria-hidden
        className="divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10"
      >
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <div className="size-11 animate-pulse rounded-xl bg-black/[0.06]" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/5 animate-pulse rounded-md bg-black/[0.06]" />
              <div className="h-3 w-1/4 animate-pulse rounded-md bg-black/[0.04]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function SelectOrganizationPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }

    if (status === "authenticated") {
      fetchMemberships();
    }
  }, [status, router]);

  async function fetchMemberships() {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/memberships", {
        method: "GET",
        cache: "no-store",
      });

      const result: MembershipResponse = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || "Failed to fetch organizations.");
      }

      setMemberships(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function selectOrganization(slug: string) {
    router.push(`/${slug}/dashboard`);
  }

  if (status === "loading" || loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <StateMessage
        tone="red"
        title="We couldn't load your organizations"
        description={error}
        action={
          <PrimaryButton onClick={fetchMemberships}>
            <FiRefreshCw aria-hidden />
            Try again
          </PrimaryButton>
        }
      />
    );
  }

  if (memberships.length === 0) {
    return (
      <StateMessage
        title="No organizations yet"
        description="You're not a member of any organization. Create one to start managing events and guests."
        action={
          <PrimaryButton onClick={() => router.push("/onboarding")}>
            <FiPlus aria-hidden />
            Create an organization
          </PrimaryButton>
        }
      />
    );
  }

  const count = memberships.length;

  return (
    <div>
      <PageHeader
        title="Choose an organization"
        description={
          count === 1
            ? "You're a member of 1 organization. Open it to continue to your dashboard."
            : `You're a member of ${count} organizations. Pick one to continue to its dashboard.`
        }
      />

      <ul className="divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 bg-white">
        {memberships.map((membership) => {
          const { organization, role } = membership;

          return (
            <li key={membership.id}>
              <button
                type="button"
                onClick={() => selectOrganization(organization.slug)}
                className="group flex w-full cursor-pointer items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-teal-50/60 focus-visible:bg-teal-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600"
              >
                <OrgAvatar org={organization} />

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.95rem] font-semibold text-black">
                    {organization.name}
                  </span>

                  <span className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                        ROLE_STYLES[role] ?? ROLE_STYLES.member
                      }`}
                    >
                      {formatRole(role)}
                    </span>

                    {!organization.is_active && (
                      <span className="text-xs text-black/45">Inactive</span>
                    )}
                  </span>
                </span>

                <FiChevronRight
                  aria-hidden
                  className="shrink-0 text-xl text-black/25 transition-colors group-hover:text-teal-600 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                />
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => router.push("/onboarding")}
        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md text-sm font-medium text-teal-600 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
      >
        <FiPlus aria-hidden />
        Create a new organization
      </button>

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/10 pt-5 text-sm">
        <p className="min-w-0 truncate text-black/55">
          {session?.user?.email ? (
            <>
              Signed in as{" "}
              <span className="font-medium text-black/75">
                {session.user.email}
              </span>
            </>
          ) : (
            "Signed in"
          )}
        </p>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="shrink-0 cursor-pointer rounded-md font-medium text-teal-600 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
