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
  { name: "Reports", href: "/reports", icon: BarChart3, id: "reports" },
];

const settingsItem: NavItem = {
  name: "Settings",
  href: "/settings",
  icon: Settings,
  id: "settings",
};

const allItems = [...mainNav, ...manageNav, settingsItem];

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
  userName: string;
  userEmail: string;
  onNavigate?: () => void;
};

function SidebarContent({
  slug,
  pathname,
  organizationName,
  userName,
  userEmail,
  onNavigate,
}: SidebarProps) {
  const renderLink = (item: NavItem) => {
    const Icon = item.icon;
    const active = matches(pathname, slug, item.href);
    return (
      <Link
        key={item.id}
        href={`/${slug}${item.href}`}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
          active
            ? "bg-white font-semibold text-black"
            : "text-white/65 hover:bg-white/10 hover:text-white"
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${
            active ? "text-teal-600" : "text-white/45 group-hover:text-teal-400"
          }`}
        />
        {item.name}
      </Link>
    );
  };

  return (
    <div className="flex h-full flex-col px-4 py-5">
      <Link
        href={`/${slug}/dashboard`}
        onClick={onNavigate}
        className="mb-6 inline-flex w-fit rounded-md px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <Image
          src="/logos/whitecrop.png"
          alt="Liinke Logo"
          width={500}
          height={500}
          className="w-24"
        />
      </Link>

      {/* Organization */}
      <div className="mb-7 rounded-2xl border-2 border-white/20 px-3 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-white bg-teal-600 text-sm font-bold text-white">
            {getInitials(organizationName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {organizationName}
            </p>
            <p className="text-[11px] uppercase tracking-widest text-white/45">
              Organization
            </p>
          </div>
        </div>
        <Link
          href="/select-organization"
          className="mt-3 inline-flex text-xs font-semibold text-teal-300 transition hover:text-white"
        >
          Switch organization
        </Link>
      </div>

      <nav
        className="flex flex-1 flex-col gap-7 overflow-y-auto"
        aria-label="Main"
      >
        {[
          { title: "Workspace", items: mainNav },
          { title: "Manage", items: manageNav },
        ].map((group) => (
          <div key={group.title} className="flex flex-col gap-1">
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-white/40">
              {group.title}
            </p>
            {group.items.map(renderLink)}
          </div>
        ))}
      </nav>

      <div className="mt-4 flex flex-col gap-1 border-t-2 border-white/15 pt-4">
        {renderLink(settingsItem)}

        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-white/5 p-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-teal-600 text-xs font-bold text-white">
            {getInitials(userName || userEmail)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {userName || "Signed in"}
            </p>
            <p className="truncate text-xs text-white/50">{userEmail}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/60 transition hover:bg-red-400/15 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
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
  const { data: session } = useSession();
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

  if (!session?.user) {
    return <DashboardSignedOut />;
  }

  const userName = session.user.name || "";
  const userEmail = session.user.email || "";

  const currentPage =
    allItems.find((item) => matches(pathname, organizationSlug, item.href))
      ?.name || "Dashboard";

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
      <aside className="sticky top-0 hidden h-screen bg-black lg:block">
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
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/70 transition hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent
              {...sidebarProps}
              onNavigate={() => setMobileNavOpen(false)}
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
        {mainNav.map((item) => {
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
