"use client";
import Link from "next/link";

import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { IoMdAdd } from "react-icons/io";
import { GoShieldCheck } from "react-icons/go";
import { IoQrCode } from "react-icons/io5";
import { SlOrganization } from "react-icons/sl";

import { Button } from "@/components/ui/button";

import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";

import Image from "next/image";
import DashboardSignedOut from "../dashboard/errorpages/DashboardSignedOut";
import { useOrganization } from "../dashboard/organization-provider";
import { useState } from "react";
import EventsModal from "../dashboard/eventsTab/modal/eventsModal";

const navItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    id: "dashboard",
  },
  {
    name: "Events",
    href: "/events",
    icon: CalendarDays,
    id: "events",
  },
  { name: "Guests", href: "/guests", icon: Users, id: "guests" },
  { name: "Team", href: "/team", icon: SlOrganization, id: "team" },
  {
    name: "Access Control",
    href: "/access-control",
    icon: GoShieldCheck,
    id: "access-control",
  },
  {
    name: "Check In",
    href: "/check-in",
    icon: IoQrCode,
    id: "check-in",
  },
  { name: "Reports", href: "/reports", icon: BarChart3, id: "reports" },
];

export default function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const object = useOrganization();
  const organizationName = object?.organization?.name || "Organization";
  const organizationSlug = object?.organization?.slug;
  const [openModal, setOpenModal] = useState(false);

  const handleModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  const orgInitials = organizationName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (!session?.user) {
    return <DashboardSignedOut />;
  }

  const today = new Date();

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-black lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-black/10 bg-black px-5 py-6 lg:flex lg:flex-col">
        <Link
          href={`/${organizationSlug}/dashboard`}
          className="mb-10 inline-flex w-fit"
        >
          <Image
            src="/logos/whitecrop.png"
            alt="Liinke Logo"
            width={500}
            height={500}
            className="w-28 md:w-28"
          />
        </Link>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={`/${organizationSlug}${item.href}`}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                  pathname === `/${organizationSlug}${item.href}`
                    ? "bg-teal-50 text-teal-700"
                    : "text-white hover:bg-white/80 hover:text-black"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col justify-between gap-3 border-t border-white/10 pt-6">
          <Link
            href={`/${organizationSlug}/settings`}
            className="flex items-center cursor-pointer gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-white hover:bg-white/20 hover:text-white"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center cursor-pointer gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-white hover:bg-red-400/20 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        <div className="mt-3 rounded-2xl border border-black/10 bg-[#f8f8f81e] p-4">
          <div className="flex items-center gap-1">
            <p className="text-sm font-bold mb-1 uppercase bg-teal-600 rounded-full w-8 h-8 flex items-center justify-center text-white">
              {orgInitials}
            </p>

            <p className="text-sm font-medium text-white">{organizationName}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between border-b border-black/10 bg-white px-4 py-4 md:px-6">
          <div>
            {/* Tab name */}
            <h1 className="text-lg font-bold text-black">
              {navItems.find((item) => item.href === pathname)?.name ||
                "Dashboard"}
            </h1>
            <p className="text-sm text-black/50">
              {today.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {openModal ? (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 transition-all duration-300 ease-in-out">
                <EventsModal onClose={handleCloseModal} />
              </div>
            ) : (
              <Button
                onClick={handleModal}
                className="hidden rounded-full cursor-pointer bg-black px-4 py-6 text-base font-semibold text-white hover:bg-black/80 md:inline-flex justify-center items-center"
              >
                {" "}
                <IoMdAdd className="mr-2 h-4 w-4" />
                New Event
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
