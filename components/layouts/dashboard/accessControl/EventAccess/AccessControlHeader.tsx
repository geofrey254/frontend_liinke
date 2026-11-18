import React from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";

import { type Event } from "@/lib/schemas/event-schema";
import { EventOption } from "@/types/access";

type Props = {
  event: Event;
  organizationSlug: string;
  events?: EventOption[];
  onEventChange?: (slug: string) => void;
};

export function AccessControlHeader({
  event,
  organizationSlug,
  events = [],
  onEventChange,
}: Props) {
  const live = !!event.start_at && new Date(event.start_at) <= new Date();

  const date = event.start_at
    ? new Date(event.start_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <header className="flex flex-col gap-4">
      <a
        href={`/${organizationSlug}/access-control`}
        className="inline-flex w-fit items-center gap-2 text-sm text-gray-500 transition-colors hover:text-black"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All events
      </a>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="line-clamp-2 text-3xl font-bold leading-tight tracking-tight text-black">
              {event.name}
            </h2>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                live
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {live ? "Live now" : "Upcoming"}
            </span>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            {[date, event.venue_name].filter(Boolean).join(" · ")}
          </p>
        </div>

        {events.length > 0 && (
          <div className="relative w-full sm:w-64">
            <select
              value={event.slug}
              onChange={(e) => onEventChange?.(e.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-gray-200 bg-white pl-4 pr-10 text-sm font-medium text-black outline-none focus:ring-2 focus:ring-black/10"
              aria-label="Switch event"
            >
              {events.map((e) => (
                <option key={e.slug} value={e.slug}>
                  {e.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          </div>
        )}
      </div>
    </header>
  );
}
