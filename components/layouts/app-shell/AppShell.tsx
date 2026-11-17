"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { IoMdAdd } from "react-icons/io";
import { GoShieldCheck } from "react-icons/go";
import { IoQrCode } from "react-icons/io5";
import { SlOrganization } from "react-icons/sl";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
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
  { name: "Check In", href: "/check-in", icon: IoQrCode, id: "check-in" },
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
  const isActive = (href: string) => {
    const full = `/${slug}${href}`;
    return pathname === full || pathname.startsWith(`${full}/`);
  };

  const renderLink = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        key={item.id}
        href={`/${slug}${item.href}`}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
          active
            ? "bg-white/10 text-white"
            : "text-white/60 hover:bg-white/5 hover:text-white"
        }`}
      >
        {active && (
          <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-teal-500" />
        )}
        <Icon
          className={`h-4 w-4 shrink-0 ${
            active ? "text-teal-400" : "text-white/50 group-hover:text-white"
          }`}
        />
        {item.name}
      </Link>
    );
  };

  return (
    <div className="flex h-full flex-col px-3 py-5">
      {/* Logo */}
      <Link
        href={`/${slug}/dashboard`}
        onClick={onNavigate}
        className="mb-6 inline-flex w-fit px-3"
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
      <div className="mb-6 flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-teal-600 text-xs font-semibold text-white">
          {getInitials(organizationName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">
            {organizationName}
          </p>
          <p className="text-xs text-white/50">Organization</p>
        </div>
      </div>

      {/* Navigation */}
      <nav
        className="flex flex-1 flex-col gap-6 overflow-y-auto"
        aria-label="Main"
      >
        <div className="flex flex-col gap-0.5">
          <p className="mb-1 px-3 text-xs font-medium text-white/40">
            Workspace
          </p>
          {mainNav.map(renderLink)}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="mb-1 px-3 text-xs font-medium text-white/40">Manage</p>
          {manageNav.map(renderLink)}
        </div>
      </nav>

      {/* Footer */}
      <div className="mt-4 flex flex-col gap-0.5 border-t border-white/10 pt-4">
        {renderLink(settingsItem)}
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign out
        </button>

        <div className="mt-3 flex items-center gap-3 px-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">
            {getInitials(userName || userEmail)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {userName}
            </p>
            <p className="truncate text-xs text-white/50">{userEmail}</p>
          </div>
        </div>
      </div>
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

  const organizationName = object?.organization?.name || "Organization";
  const organizationSlug = object?.organization?.slug;

  if (!session?.user) {
    return <DashboardSignedOut />;
  }

  const userName = session.user.name || "";
  const userEmail = session.user.email || "";

  const currentPage =
    allItems.find((item) => {
      const full = `/${organizationSlug}${item.href}`;
      return pathname === full || pathname.startsWith(`${full}/`);
    })?.name || "Dashboard";

  const today = new Date().toLocaleDateString("en-US", {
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
    <div className="min-h-screen bg-[#f8f8f8] text-black lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen bg-black lg:block">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-black shadow-xl">
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-white/60 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              {...sidebarProps}
              onNavigate={() => setMobileNavOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/10 bg-white px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="rounded-md p-2 text-black/70 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-semibold leading-tight text-black">
                {currentPage}
              </h1>
              <p className="text-xs text-black/50">{today}</p>
            </div>
          </div>

          <Button
            onClick={() => setOpenModal(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-black px-4 text-sm font-medium text-white hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <IoMdAdd className="h-4 w-4" />
            <span className="hidden sm:inline">New event</span>
          </Button>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 md:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Events modal */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <EventsModal onClose={() => setOpenModal(false)} />
        </div>
      )}
    </div>
  );
}
