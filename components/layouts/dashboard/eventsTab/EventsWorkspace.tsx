"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  FilePenLine,
  LoaderCircle,
  Plus,
  Search,
  Users,
  AlertCircle,
} from "lucide-react";
import EventsModal from "./modal/eventsModal";
import type { Event } from "@/lib/schemas/event-schema";
import EventGuestPanel from "@/components/guests/EventGuestPanel";

type EventTab = "published" | "drafts";

const TABS: { id: EventTab; label: string }[] = [
  { id: "published", label: "Published" },

  { id: "drafts", label: "Drafts" },
];

const matchesTab = (event: Event, tab: EventTab) =>
  tab === "published"
    ? event.status === "published"
    : event.status !== "published";

function StatusBadge({ status }: { status: string }) {
  const styles =
    status === "draft"
      ? "bg-amber-50 text-amber-700 ring-amber-600/20"
      : status === "published"
        ? "bg-teal-50 text-teal-700 ring-teal-600/20"
        : "bg-black/5 text-black/60 ring-black/10";
  const dot =
    status === "draft"
      ? "bg-amber-500"
      : status === "published"
        ? "bg-teal-600"
        : "bg-black/40";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium capitalize ring-1 ring-inset ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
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
          event.slug.toLowerCase().includes(q),
      );
  }, [events, activeTab, query]);

  const tabHasEvents = counts[activeTab] > 0;
  const isSearching = query.trim().length > 0;

  return (
    <>
      <section
        data-organization-slug={organizationSlug}
        className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm"
      >
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-black/10 px-4 py-5 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <h2 className="text-lg font-semibold text-black">All events</h2>
            <p className="mt-1 text-sm text-black/55">
              Finish drafts and manage the events you have published.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64 md:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events"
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
          className="flex gap-1 border-b border-black/10 px-4 md:px-6"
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
              activeTab === "drafts" && (
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4" />
                  Create event
                </button>
              )
            )}
          </div>
        ) : (
          <div>
            {/* Column headings (desktop) */}
            <div className="hidden grid-cols-[minmax(0,1fr)_180px_120px_190px] gap-4 border-b border-black/10 bg-[#f8f8f8] px-6 py-2.5 text-xs font-medium text-black/50 md:grid">
              <span>Event</span>
              <span>Timezone</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>

            <ul className="divide-y divide-black/10">
              {visibleEvents.map((event) => {
                const canManage =
                  event.status === "draft" || event.status === "published";
                return (
                  <li
                    key={event.id}
                    className="grid grid-cols-1 items-center gap-3 px-4 py-4 transition-colors hover:bg-[#f8f8f8] md:grid-cols-[minmax(0,1fr)_180px_120px_190px] md:gap-4 md:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3">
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

                    <p className="truncate text-sm text-black/60 md:block">
                      {event.timezone_name}
                    </p>

                    <div>
                      <StatusBadge status={event.status} />
                    </div>

                    <div className="flex items-center gap-2 md:justify-end">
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
                  </li>
                );
              })}
            </ul>
          </div>
        )}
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
