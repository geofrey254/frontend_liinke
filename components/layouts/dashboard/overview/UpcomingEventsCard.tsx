"use client";

import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { events } from "@/data/events";
import { useOrganization } from "../organization-provider";

export function UpcomingEventsCard() {
  const { organization } = useOrganization();

  return (
    <div className="rounded-[24px] border border-black/10 bg-white p-5 shadow-sm md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-teal-700">Upcoming events</p>
          <h3 className="mt-2 text-xl font-bold">Keep the calendar moving</h3>
        </div>
        <Link
          href={`/${organization.slug}/events`}
          className="text-sm font-semibold text-black/50 hover:text-black"
        >
          View all
        </Link>
      </div>
      <div className="mt-5 divide-y divide-black/10">
        {events.map((event) => (
          <div key={event.name} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f8f8f8] text-black/50">
              <CalendarDays className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{event.name}</p>
              <p className="mt-1 text-xs text-black/45">{event.date} · {event.guests.toLocaleString()} guests</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${event.status === "live" ? "bg-teal-50 text-teal-700" : "bg-black/5 text-black/50"}`}>{event.status}</span>
            <ChevronRight className="hidden h-4 w-4 text-black/25 sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
