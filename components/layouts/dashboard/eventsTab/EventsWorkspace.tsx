"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  FilePenLine,
  LoaderCircle,
  MapPin,
  Plus,
  Search,
  Users,
  AlertCircle,
} from "lucide-react";
import EventsModal from "./modal/eventsModal";
import type { Event } from "@/lib/schemas/event-schema";
import EventGuestPanel from "@/components/layouts/dashboard/guests/EventGuestPanel";

type EventTab = "published" | "drafts";

const TABS: { id: EventTab; label: string }[] = [
  { id: "published", label: "Published" },
  { id: "drafts", label: "Drafts" },
];

/**
 * Fields that may not exist on your Event schema yet.
 * Rename `venue_name` / `end_at` to match your real field names.
 */
type EventExtras = Event & {
  end_at?: string | null;
  venue_name?: string | null;
  venue?: string | null;
  location?: string | null;
};

const FALLBACK_DURATION_MS = 3 * 60 * 60 * 1000; // used when an event has no end time

const matchesTab = (event: Event, tab: EventTab) =>
  tab === "published"
    ? event.status === "published"
    : event.status !== "published";

const getVenue = (event: Event) => {
  const e = event as EventExtras;
  return e.venue_name || e.venue || e.location || null;
};

function formatStart(event: Event) {
  if (!event.start_at) return null;
  const date = new Date(event.start_at);
  if (Number.isNaN(date.getTime())) return null;
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  };
  try {
    return new Intl.DateTimeFormat("en-US", {
      ...options,
      timeZone: event.timezone_name,
    }).format(date);
  } catch {
    // Invalid or missing timezone name: fall back to the viewer's timezone.
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }
}

function relativeUntil(startMs: number, now: number) {
  const mins = Math.max(1, Math.floor((startMs - now) / 60000));
  if (mins < 60) return `in ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `in ${hours} hr`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

type Display = {
  label: string;
  hint?: string;
  tone: "live" | "upcoming" | "draft" | "neutral";
};

function getDisplay(event: Event, now: number): Display {
  if (event.status === "draft") return { label: "Draft", tone: "draft" };
  if (event.status !== "published") {
    return { label: event.status, tone: "neutral" };
  }
  if (!event.start_at) return { label: "Published", tone: "upcoming" };

  const start = new Date(event.start_at).getTime();
  if (Number.isNaN(start)) return { label: "Published", tone: "upcoming" };

  const endRaw = (event as EventExtras).end_at;
  const parsedEnd = endRaw ? new Date(endRaw).getTime() : NaN;
  const end = Number.isNaN(parsedEnd)
    ? start + FALLBACK_DURATION_MS
    : parsedEnd;

  if (now < start) {
    return {
      label: "Upcoming",
      hint: relativeUntil(start, now),
      tone: "upcoming",
    };
  }
  if (now <= end) return { label: "Live", tone: "live" };
  return { label: "Ended", tone: "neutral" };
}

const BADGE_STYLES: Record<Display["tone"], { badge: string; dot: string }> = {
  live: { badge: "bg-teal-600 text-white ring-teal-600", dot: "bg-white" },
  upcoming: {
    badge: "bg-teal-50 text-teal-700 ring-teal-600/20",
    dot: "bg-teal-600",
  },
  draft: {
    badge: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dot: "bg-amber-500",
  },
  neutral: {
    badge: "bg-black/5 text-black/60 ring-black/10",
    dot: "bg-black/40",
  },
};

function StatusBadge({ display }: { display: Display }) {
  const styles = BADGE_STYLES[display.tone];
  return (
    <div className="flex flex-col items-start gap-1">
      <span
        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium capitalize ring-1 ring-inset ${styles.badge}`}
      >
        <span className="relative flex h-1.5 w-1.5">
          {display.tone === "live" && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75 motion-reduce:animate-none" />
          )}
          <span className={`relative h-1.5 w-1.5 rounded-full ${styles.dot}`} />
        </span>
        {display.label}
      </span>
      {display.hint && (
        <span className="text-xs text-black/45">{display.hint}</span>
      )}
    </div>
  );
}

function SkeletonRows() {
  return (
    <div className="divide-y divide-black/10" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4 md:px-6">
          <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-black/5" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-48 animate-pulse rounded bg-black/5" />
            <div className="h-3 w-28 animate-pulse rounded bg-black/5" />
          </div>
          <div className="hidden h-6 w-20 animate-pulse rounded-md bg-black/5 sm:block" />
        </div>
      ))}
    </div>
  );
}

export default function EventsWorkspace({
  organizationSlug,
}: {
  organizationSlug: string;
}) {
  const [activeTab, setActiveTab] = useState<EventTab>("published");
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [editingEvent, setEditingEvent] = useState<Event>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [guestEvent, setGuestEvent] = useState<Event | null>(null);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/events", { cache: "no-store" });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error ?? "Unable to load events.");
      }
      setEvents(Array.isArray(data) ? data : (data?.events ?? []));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load events.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadEvents(), 0);
    const handleChange = () => void loadEvents();
    window.addEventListener("events:changed", handleChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("events:changed", handleChange);
    };
  }, [loadEvents]);

  // Keep "Live" / "Upcoming" fresh without a reload.
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const counts = useMemo(
    () => ({
      drafts: events.filter((e) => matchesTab(e, "drafts")).length,
      published: events.filter((e) => matchesTab(e, "published")).length,
    }),
    [events],
  );

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((event) => matchesTab(event, activeTab))
      .filter(
        (event) =>
          !q ||
          event.name.toLowerCase().includes(q) ||
          event.slug.toLowerCase().includes(q) ||
          (getVenue(event) ?? "").toLowerCase().includes(q),
      );
  }, [events, activeTab, query]);

  const tabHasEvents = counts[activeTab] > 0;
  const isSearching = query.trim().length > 0;

  return (
    <>
      <section data-organization-slug={organizationSlug}>
        {/* Header */}
        <div className="flex flex-col gap-4 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
              Events
            </h2>
            <p className="mt-2 text-sm text-black/55">
              Finish drafts and manage the events you have published.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-72 md:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or venue"
                aria-label="Search events"
                className="h-9 w-full rounded-lg border border-black/15 bg-white pl-9 pr-3 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-black px-3.5 text-sm font-medium text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Create event</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Event status"
          className="flex gap-1 border-b border-black/10"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  selected
                    ? "border-teal-600 text-teal-700"
                    : "border-transparent text-black/50 hover:text-black"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${
                    selected
                      ? "bg-teal-50 text-teal-700"
                      : "bg-black/5 text-black/55"
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="mt-5 overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
          {isLoading ? (
            <>
              <span className="sr-only">
                <LoaderCircle className="h-4 w-4 animate-spin" /> Loading events
              </span>
              <SkeletonRows />
            </>
          ) : error ? (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-black">
                We couldn&apos;t load your events
              </h3>
              <p className="mt-1 max-w-sm text-sm text-black/55">{error}</p>
              <button
                type="button"
                onClick={() => void loadEvents()}
                className="mt-5 cursor-pointer rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                Try again
              </button>
            </div>
          ) : visibleEvents.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f8f8f8] text-black/40">
                {isSearching ? (
                  <Search className="h-5 w-5" />
                ) : (
                  <CalendarDays className="h-5 w-5" />
                )}
              </span>
              <h3 className="mt-4 text-base font-semibold text-black">
                {isSearching && tabHasEvents
                  ? "No matching events"
                  : activeTab === "drafts"
                    ? "No drafts yet"
                    : "No published events yet"}
              </h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-black/55">
                {isSearching && tabHasEvents
                  ? `Nothing in ${activeTab} matches "${query.trim()}". Try a different name or clear the search.`
                  : activeTab === "drafts"
                    ? "Save an event as a draft and it will show up here so you can finish it later."
                    : "Events appear here once they are published."}
              </p>
              {isSearching && tabHasEvents ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mt-5 cursor-pointer rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  Clear search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4" />
                  Create event
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-black/10 bg-[#f8f8f8] text-xs font-medium text-black/50">
                    <th scope="col" className="px-6 py-3 font-medium">
                      Event
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Date and venue
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-right font-medium"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {visibleEvents.map((event) => {
                    const canManage =
                      event.status === "draft" || event.status === "published";
                    const startLabel = formatStart(event);
                    const venue = getVenue(event);
                    const display = getDisplay(event, now);

                    return (
                      <tr
                        key={event.id}
                        className="transition-colors hover:bg-[#f8f8f8]"
                      >
                        {/* Event */}
                        <td className="max-w-[280px] px-6 py-4 align-middle">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white text-black/50">
                              <CalendarDays className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-black">
                                {event.name}
                              </p>
                              <p className="truncate text-xs text-black/50">
                                /{event.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Date and venue */}
                        <td className="max-w-[280px] px-4 py-4 align-middle">
                          <p
                            className={`truncate text-sm ${
                              startLabel
                                ? "font-medium text-black"
                                : "text-black/40"
                            }`}
                          >
                            {startLabel ?? "Date not set"}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-black/50">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">
                              {venue ?? "Venue not set"}
                            </span>
                          </p>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4 align-middle">
                          <StatusBadge display={display} />
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 align-middle">
                          <div className="flex items-center justify-end gap-2">
                            {canManage && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setGuestEvent(event)}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-teal-600 px-3 text-sm font-medium text-teal-700 transition-colors hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                                >
                                  <Users className="h-3.5 w-3.5" />
                                  Guests
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingEvent(event)}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 px-3 text-sm font-medium text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                                >
                                  <FilePenLine className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {(editingEvent !== undefined || isCreateOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <EventsModal
            event={editingEvent}
            onClose={() => {
              setEditingEvent(undefined);
              setIsCreateOpen(false);
              void loadEvents();
            }}
          />
        </div>
      )}
      {guestEvent && (
        <EventGuestPanel
          eventId={guestEvent.id}
          eventName={guestEvent.name}
          onClose={() => setGuestEvent(null)}
        />
      )}
    </>
  );
}
