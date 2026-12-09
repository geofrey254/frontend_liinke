"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { IoMdAdd } from "react-icons/io";
import { GoShieldCheck } from "react-icons/go";
import { IoQrCode } from "react-icons/io5";
import { SlOrganization } from "react-icons/sl";
import {
  LayoutDashboard,
  CalendarDays,
  ChevronsUpDown,
  Ticket,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import DashboardSignedOut from "../dashboard/errorpages/DashboardSignedOut";
import { useOrganization } from "../dashboard/organization-provider";
import EventsModal from "../dashboard/eventsTab/modal/eventsModal";

type NavItem = {
  name: string;
  href: string;
  icon: React.ElementType;
  id: string;
};

const mainNav: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    id: "dashboard",
  },
  { name: "Events", href: "/events", icon: CalendarDays, id: "events" },
  { name: "Guests", href: "/guests", icon: Users, id: "guests" },
  { name: "Passes", href: "/passes", icon: Ticket, id: "passes" },
  { name: "Attendance", href: "/attendance", icon: IoQrCode, id: "attendance" },
];

const manageNav: NavItem[] = [
  { name: "Team", href: "/team", icon: SlOrganization, id: "team" },
  {
    name: "Access Control",
    href: "/access-control",
    icon: GoShieldCheck,
    id: "access-control",
  },
  { name: "Reports", href: "/analytics", icon: BarChart3, id: "reports" },
];

const settingsItem: NavItem = {
  name: "Settings",
  href: "/settings",
  icon: Settings,
  id: "settings",
};

const allItems = [...mainNav, ...manageNav, settingsItem];

// Pages that are reachable but not in the sidebar. They still need a title.
const unlistedRoutes = [{ name: "Check-in", href: "/check-in" }];

// The mobile bottom bar has room for four items plus "More".
const quickNav = mainNav.filter((item) =>
  ["dashboard", "events", "guests", "attendance"].includes(item.id),
);

function formatRole(role?: string) {
  return role ? role.charAt(0).toUpperCase() + role.slice(1) : "Member";
}

function getInitials(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const matches = (pathname: string, slug: string | undefined, href: string) => {
  const full = `/${slug}${href}`;
  return pathname === full || pathname.startsWith(`${full}/`);
};

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

type SidebarProps = {
  slug?: string;
  pathname: string;
  organizationName: string;
  organizationLogoUrl?: string | null;
  role?: string;
  permissions?: string[];
  userName: string;
  userEmail: string;
  onNavigate?: () => void;
  /** Set for the mobile drawer, which shows a close button in the brand row. */
  onClose?: () => void;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

function SidebarContent({
  slug,
  pathname,
  organizationName,
  organizationLogoUrl,
  role,
  permissions = [],
  userName,
  userEmail,
  onNavigate,
  onClose,
}: SidebarProps) {
  const visibleManageNav = manageNav.filter(
    (item) => item.id !== "team" || permissions.includes("manage_team"),
  );
  const renderLink = (item: NavItem) => {
    const Icon = item.icon;
    const active = matches(pathname, slug, item.href);
    return (
      <Link
        key={item.id}
        href={`/${slug}${item.href}`}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`group flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${focusRing} ${
          active
            ? "bg-white font-semibold text-black shadow-[3px_3px_0_0_#0d9488]"
            : "text-white/70 hover:bg-white/10 hover:text-white"
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${
            active ? "text-teal-600" : "text-white/50 group-hover:text-teal-400"
          }`}
          aria-hidden
        />
        {item.name}
      </Link>
    );
  };

  return (
    <div className="flex h-full flex-col">
      {/* Brand row. Same height as the top bar so the divider lines up. */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b-2 border-white/15 px-5">
        <Link
          href={`/${slug}/dashboard`}
          onClick={onNavigate}
          aria-label="Liinke, go to dashboard"
          className={`rounded-md transition hover:opacity-85 ${focusRing}`}
        >
          <Image
            src="/logos/whitecrop.png"
            alt=""
            width={985}
            height={268}
            sizes="128px"
            priority
            className="h-auto w-32"
          />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close menu"
            className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white/70 transition hover:bg-white hover:text-black ${focusRing}`}
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-5">
        {/* Organization switcher */}
        <Link
          href="/select-organization"
          onClick={onNavigate}
          aria-label={`${organizationName}. Switch organization`}
          title={`${organizationName}: switch organization`}
          className={`group flex items-center gap-3 rounded-2xl border-2 border-white/20 p-3 transition hover:border-white ${focusRing}`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-teal-600 text-sm font-bold text-white">
            {organizationLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={organizationLogoUrl}
                alt=""
                className="h-full w-full bg-white object-contain p-0.5"
              />
            ) : (
              getInitials(organizationName)
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">
              {organizationName}
            </span>
            <span className="mt-0.5 block truncate text-xs text-white/55">
              {formatRole(role)}
            </span>
          </span>
          <ChevronsUpDown
            className="h-4 w-4 shrink-0 text-white/40 transition group-hover:text-teal-300"
            aria-hidden
          />
        </Link>

        {/* Navigation. The side padding keeps the active shadow from clipping. */}
        <nav
          className="-mx-1 mt-6 flex flex-1 flex-col gap-6 overflow-y-auto px-1 pb-1"
          aria-label="Main"
        >
          {[
            { title: "Workspace", items: mainNav },
            { title: "Manage", items: visibleManageNav },
          ].map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <p className="mb-1 px-3 text-xs font-semibold text-white/45">
                {group.title}
              </p>
              {group.items.map(renderLink)}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="mt-4 flex flex-col gap-3 border-t-2 border-white/15 pt-4">
          <div className="-mx-1 px-1">{renderLink(settingsItem)}</div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-teal-600 text-xs font-bold text-white">
              {getInitials(userName || userEmail)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {userName || "Signed in"}
              </p>
              <p className="truncate text-xs text-white/55">{userEmail}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/60 transition hover:bg-red-400/15 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <LogOut className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

function ModalOverlay({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
    >
      {children}
    </div>
  );
}

export default function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const object = useOrganization();
  const [openModal, setOpenModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const closeModal = useCallback(() => setOpenModal(false), []);

  // Drawer: Esc closes it and the page behind it stops scrolling.
  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setMobileNavOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  const organizationName = object?.organization?.name || "Organization";
  const organizationSlug = object?.organization?.slug;
  const organizationLogoUrl = object?.organization?.logo_url;

  // While the session loads, don't flash the signed-out page at signed-in users.
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#f8f8f8] lg:grid lg:grid-cols-[272px_1fr]">
        <div className="hidden bg-black lg:block" aria-hidden />
        <div role="status" className="p-8 text-sm text-black/60">
          Loading your workspace…
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return <DashboardSignedOut />;
  }

  const userName = session.user.name || "";
  const userEmail = session.user.email || "";

  const currentPage =
    [...allItems, ...unlistedRoutes].find((item) =>
      matches(pathname, organizationSlug, item.href),
    )?.name || "Dashboard";

  const now = new Date();
  const todayLong = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const sidebarProps: SidebarProps = {
    slug: organizationSlug,
    pathname,
    organizationName,
    organizationLogoUrl,
    role: object?.membership?.role,
    permissions: object?.membership?.effective_permissions ?? [],
    userName,
    userEmail,
  };

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-black lg:grid lg:grid-cols-[272px_1fr]">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-full bg-black px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen bg-black lg:block lg:h-dvh">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r-2 border-white/20 bg-black"
          >
            <SidebarContent
              {...sidebarProps}
              onNavigate={() => setMobileNavOpen(false)}
              onClose={() => setMobileNavOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b-2 border-black bg-white px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-black text-black transition hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold uppercase tracking-widest text-teal-600">
                {organizationName}
              </p>
              <h1 className="truncate text-xl font-extrabold leading-tight tracking-tight text-black">
                {currentPage}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <p
              className="hidden items-center gap-2 rounded-full border border-black/15 px-3.5 py-1.5 text-xs font-medium text-black/65 md:flex"
              title={todayLong}
            >
              <CalendarDays className="h-3.5 w-3.5 text-teal-600" aria-hidden />
              {todayLong}
            </p>
            <button
              onClick={() => setOpenModal(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border-2 border-black bg-teal-600 px-4 text-sm font-semibold text-white shadow-[3px_3px_0_0_#000] transition hover:-translate-y-px hover:bg-teal-700 active:translate-x-px active:translate-y-px active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <IoMdAdd className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">New event</span>
              <span className="sr-only sm:hidden">New event</span>
            </button>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full flex-1 px-4 py-6 pb-28 md:px-6 lg:px-8 lg:pb-6"
        >
          {children}
        </main>
      </div>

      {/* Mobile quick-nav */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t-2 border-black bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {quickNav.map((item) => {
          const Icon = item.icon;
          const active = matches(pathname, organizationSlug, item.href);
          return (
            <Link
              key={item.id}
              href={`/${organizationSlug}${item.href}`}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-1 px-1 pb-2 pt-3 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 ${
                active ? "text-teal-700" : "text-black/55"
              }`}
            >
              {active && (
                <span className="absolute inset-x-4 top-0 h-1 rounded-b-full bg-teal-600" />
              )}
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMobileNavOpen(true)}
          className="flex cursor-pointer flex-col items-center gap-1 px-1 pb-2 pt-3 text-[11px] font-semibold text-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
        >
          <Menu className="h-5 w-5" />
          More
        </button>
      </nav>

      {openModal && (
        <ModalOverlay onClose={closeModal}>
          <EventsModal onClose={closeModal} />
        </ModalOverlay>
      )}
    </div>
  );
}
