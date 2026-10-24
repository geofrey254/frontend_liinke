"use client";
import Link from "next/link";

import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
} from "lucide-react";

import Image from "next/image";
import DashboardSignedOut from "../dashboard/errorpages/DashboardSignedOut";
import { useOrganization } from "../dashboard/organization-provider";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Events", href: "/events", icon: CalendarDays },
  { name: "Guests", href: "/guests", icon: Users },
  { name: "Team", href: "/team", icon: Users },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Billing", href: "/billing", icon: CreditCard },
  { name: "Settings", href: "/settings", icon: Settings },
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

  if (!session?.user) {
    return <DashboardSignedOut />;
  }

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-black lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-black/10 bg-white px-5 py-6 lg:flex lg:flex-col">
        <Link href="/dashboard" className="mb-10 inline-flex w-fit">
          <Image
            src="/logos/cropped.png"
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
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? "bg-teal-50 text-teal-700"
                    : "text-black/60 hover:bg-black/5 hover:text-black"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-black/10 bg-[#f8f8f8] p-4">
          <p className="text-sm font-semibold text-black mb-1">Workspace</p>
          <p className="text-xs leading-[1.6] text-black/55">
            Event operations dashboard scaffold.
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between border-b border-black/10 bg-white px-4 py-4 md:px-6">
          <div>
            <h1 className="text-lg font-bold text-black">{organizationName}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/settings"
              className="hidden rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-black/70 hover:bg-black/5 md:inline-flex"
            >
              Settings
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="inline-flex items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-black/80"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
