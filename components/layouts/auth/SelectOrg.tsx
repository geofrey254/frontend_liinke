"use client";

import { useEffect, useMemo, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Plus,
  Search,
  TriangleAlert,
  Building2,
} from "lucide-react";
import type { Organization } from "@/lib/schemas/organization-schema";
import {
  Skeleton,
  Spinner,
  pillDark,
  pillOutline,
} from "@/components/layouts/dashboard/overview/UI";

interface Membership {
  id: number;
  organization_id: number;
  user_id: number;
  role: string;
  organization: Organization;
}

interface MembershipResponse {
  message?: string;
  error?: string;
  data: Membership[];
}

const LAST_ORG_KEY = "liinke:last-organization";
/** Show the search box once the list is long enough to need it. */
const SEARCH_THRESHOLD = 5;

const ROLE_STYLES: Record<string, { label: string; className: string }> = {
  owner: {
    label: "Owner",
    className: "border-black bg-teal-600 text-white",
  },
  admin: {
    label: "Admin",
    className: "border-teal-600 bg-white text-teal-700",
  },
  member: {
    label: "Member",
    className: "border-black/20 bg-white text-black/60",
  },
};

function roleMeta(role: string) {
  return (
    ROLE_STYLES[role.toLowerCase()] ?? {
      label: role.charAt(0).toUpperCase() + role.slice(1),
      className: "border-black/20 bg-white text-black/60",
    }
  );
}

function getInitials(value: string) {
  return (
    value
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}

function humanize(value: string) {
  return value.replace(/[_-]+/g, " ").trim();
}

function readLastSlug() {
  try {
    return window.localStorage.getItem(LAST_ORG_KEY);
  } catch {
    return null;
  }
}

function saveLastSlug(slug: string) {
  try {
    window.localStorage.setItem(LAST_ORG_KEY, slug);
  } catch {
    /* storage can be blocked; remembering is a nicety, not a requirement */
  }
}

function OrgAvatar({ organization }: { organization: Organization }) {
  const [broken, setBroken] = useState(false);

  return (
    <span
      aria-hidden
      className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-black bg-teal-600 text-sm font-bold text-white"
    >
      {organization.logo_url && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={organization.logo_url}
          alt=""
          className="h-full w-full bg-white object-cover p-1"
          onError={() => setBroken(true)}
        />
      ) : (
        getInitials(organization.name)
      )}
    </span>
  );
}

function OrgRow({
  membership,
  isLast,
  isSelecting,
  disabled,
  onSelect,
}: {
  membership: Membership;
  isLast: boolean;
  isSelecting: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const { organization } = membership;
  const role = roleMeta(membership.role);

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        disabled={disabled}
        aria-busy={isSelecting}
        className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 bg-white p-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed ${
          isSelecting
            ? "border-black shadow-[4px_4px_0_0_#0d9488]"
            : "border-black/15 hover:border-black hover:shadow-[4px_4px_0_0_#0d9488] disabled:opacity-50 disabled:hover:border-black/15 disabled:hover:shadow-none"
        }`}
      >
        <OrgAvatar organization={organization} />

        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-black">
            {organization.name}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className={`rounded-full border-2 px-2 py-0.5 text-[11px] font-semibold leading-none ${role.className}`}
            >
              {role.label}
            </span>
            {organization.category && (
              <span className="truncate text-xs capitalize text-black/55">
                {humanize(organization.category)}
              </span>
            )}
            {isLast && (
              <span className="text-xs font-semibold text-teal-700">
                Last used
              </span>
            )}
          </span>
        </span>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center text-black/35 transition group-hover:text-teal-600">
          {isSelecting ? (
            <>
              <Spinner className="h-5 w-5 text-teal-600" />
              <span className="sr-only">Opening {organization.name}</span>
            </>
          ) : (
            <ArrowRight
              className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-1"
              aria-hidden
            />
          )}
        </span>
      </button>
    </li>
  );
}

function ListSkeleton() {
  return (
    <div
      className="space-y-3"
      role="status"
      aria-live="polite"
      aria-label="Loading your organizations"
    >
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-[82px] !rounded-2xl" />
      ))}
    </div>
  );
}

function StateBlock({
  icon,
  title,
  body,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-black/25 px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-teal-600 text-white shadow-[4px_4px_0_0_#000]">
        {icon}
      </span>
      <h3 className="mt-6 text-lg font-semibold text-black">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-black/60">{body}</p>
      {children && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
}

export default function SelectOrganizationPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [lastSlug, setLastSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectError, setSelectError] = useState<string | null>(null);
  const [selectingSlug, setSelectingSlug] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=%2Fselect-organization");
      return;
    }
    if (status !== "authenticated") return;

    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/memberships", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          router.replace("/login?callbackUrl=%2Fselect-organization");
          return;
        }

        const result: MembershipResponse | null = await response
          .json()
          .catch(() => null);

        if (!response.ok) {
          // The API route replies with `error`; `message` is the success field.
          throw new Error(
            result?.error ??
              result?.message ??
              "Failed to fetch organizations.",
          );
        }

        setMemberships(result?.data ?? []);
        setLastSlug(readLastSlug());
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted) return;
        setLoadError(
          err instanceof Error ? err.message : "Something went wrong.",
        );
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [status, router, reloadKey]);

  function retry() {
    setLoading(true);
    setLoadError(null);
    setReloadKey((key) => key + 1);
  }

  async function selectOrganization(slug: string) {
    if (selectingSlug) return;
    setSelectError(null);
    setSelectingSlug(slug);

    try {
      const response = await fetch("/api/organization/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
        cache: "no-store",
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.error ?? "Unable to select this organization.");
      }
      saveLastSlug(slug);
      // Keep the row in its "opening" state until the dashboard takes over.
      router.push(`/${slug}/dashboard`);
    } catch (err) {
      setSelectError(
        err instanceof Error
          ? err.message
          : "Unable to select this organization.",
      );
      setSelectingSlug(null);
    }
  }

  // Last used first, then alphabetical.
  const sorted = useMemo(
    () =>
      [...memberships].sort((a, b) => {
        const aLast = a.organization.slug === lastSlug;
        const bLast = b.organization.slug === lastSlug;
        if (aLast !== bLast) return aLast ? -1 : 1;
        return a.organization.name.localeCompare(b.organization.name);
      }),
    [memberships, lastSlug],
  );

  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      needle
        ? sorted.filter(
            ({ organization }) =>
              organization.name.toLowerCase().includes(needle) ||
              organization.slug.toLowerCase().includes(needle),
          )
        : sorted,
    [sorted, needle],
  );

  const showSearch = memberships.length > SEARCH_THRESHOLD;
  const email = session?.user?.email;
  const busy = selectingSlug !== null;

  return (
    <div>
      <div className="mb-8">
        <p className="mb-3 text-[0.72rem] font-bold uppercase tracking-widest text-teal-600">
          Select organization
        </p>
        <h2 className="mb-3 text-[clamp(2rem,4vw,2.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black">
          Choose your workspace.
        </h2>
        <p className="text-sm leading-[1.7] text-black/55">
          Pick the organization you want to manage. You can switch at any time
          from the sidebar.
        </p>
      </div>

      {(status === "loading" || loading) && !loadError ? (
        <ListSkeleton />
      ) : loadError ? (
        <StateBlock
          icon={<TriangleAlert className="h-6 w-6" aria-hidden />}
          title="We couldn't load your organizations"
          body={loadError}
        >
          <button type="button" onClick={retry} className={pillDark}>
            Try again
          </button>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className={pillOutline}
          >
            Sign out
          </button>
        </StateBlock>
      ) : memberships.length === 0 ? (
        <StateBlock
          icon={<Building2 className="h-6 w-6" aria-hidden />}
          title="No organizations yet"
          body="Create your first organization to start building events, inviting guests and scanning entry. Expecting an invite instead? Open the link in your invitation email."
        >
          <button
            type="button"
            onClick={() => router.push("/onboarding")}
            className={pillDark}
          >
            <Plus className="h-4 w-4" aria-hidden />
            Create an organization
          </button>
        </StateBlock>
      ) : (
        <div className="space-y-4">
          {showSearch && (
            <form
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                // Enter jumps straight in when the search narrows to one result.
                if (visible.length === 1) {
                  selectOrganization(visible[0].organization.slug);
                }
              }}
            >
              <label htmlFor="org-search" className="sr-only">
                Search organizations
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
                  aria-hidden
                />
                <input
                  id="org-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={`Search ${memberships.length} organizations`}
                  autoComplete="off"
                  className="w-full rounded-full border-2 border-black/15 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/40 focus:border-black"
                />
              </div>
            </form>
          )}

          {selectError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl border-2 border-red-400/50 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {selectError}
            </p>
          )}

          {visible.length === 0 ? (
            <p className="rounded-2xl border-2 border-dashed border-black/25 px-4 py-8 text-center text-sm text-black/55">
              No organization matches &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul
              aria-label="Your organizations"
              className="-mx-1.5 max-h-[min(26rem,52dvh)] space-y-3 overflow-y-auto px-1.5 pb-2 pt-1"
            >
              {visible.map((membership) => (
                <OrgRow
                  key={membership.id}
                  membership={membership}
                  isLast={membership.organization.slug === lastSlug}
                  isSelecting={selectingSlug === membership.organization.slug}
                  disabled={busy}
                  onSelect={() =>
                    selectOrganization(membership.organization.slug)
                  }
                />
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => router.push("/onboarding")}
            disabled={busy}
            className={`${pillOutline} w-full justify-center`}
          >
            <Plus className="h-4 w-4" aria-hidden />
            Create another organization
          </button>
        </div>
      )}

      {email && (
        <p className="mt-8 text-sm text-black/55">
          Signed in as{" "}
          <span className="font-medium text-black/75">{email}</span>.{" "}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="cursor-pointer text-teal-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            Not you?
          </button>
        </p>
      )}
    </div>
  );
}
