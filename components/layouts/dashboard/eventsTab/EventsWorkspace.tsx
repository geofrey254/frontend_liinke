"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, FilePenLine, LoaderCircle } from "lucide-react";
import EventsModal from "./modal/eventsModal";
import type { Event } from "@/lib/schemas/event-schema";
import EventGuestPanel from "@/components/guests/EventGuestPanel";

type EventTab = "published" | "drafts";

export default function EventsWorkspace({
  organizationSlug,
}: {
  organizationSlug: string;
}) {
  const [activeTab, setActiveTab] = useState<EventTab>("drafts");
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  const visibleEvents = events.filter((event) =>
    activeTab === "drafts"
      ? event.status === "draft"
      : event.status !== "draft",
  );

  return (
    <>
      <div
        data-organization-slug={organizationSlug}
        className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm md:p-8"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[0.72rem] font-bold uppercase tracking-widest text-teal-600">
              Events
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-black">
              Keep your event plans moving.
            </h2>
            <p className="mt-3 max-w-[680px] text-sm leading-[1.7] text-black/55">
              Save unfinished ideas as drafts and return to complete them when
              you are ready.
            </p>
          </div>
        </div>

        <div className="mt-8 flex gap-2 border-b border-black/10">
          {(["drafts", "published"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-4 py-3 cursor-pointer text-sm font-semibold capitalize ${
                activeTab === tab
                  ? "border-teal-600 text-teal-700"
                  : "border-transparent text-black/45 hover:text-black"
              }`}
            >
              {tab}{" "}
              <span className="ml-1 rounded-full bg-black/5 px-2 py-0.5 text-xs">
                {
                  events.filter((event) =>
                    tab === "drafts"
                      ? event.status === "draft"
                      : event.status !== "draft",
                  ).length
                }
              </span>
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-black/50">
            <LoaderCircle className="h-5 w-5 animate-spin" /> Loading events...
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadEvents()}
              className="mt-4 rounded-full border border-black/15 px-4 py-2 text-sm font-semibold"
            >
              Try again
            </button>
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <CalendarDays className="h-8 w-8 text-black/25" />
            <h3 className="mt-4 text-lg font-bold">
              {activeTab === "drafts"
                ? "No draft events yet"
                : "No published events yet"}
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-black/50">
              {activeTab === "drafts"
                ? "Save an event as a draft and it will appear here for later editing."
                : "Completed events will appear here."}
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-black/10">
            {visibleEvents.map((event) => (
              <div key={event.id} className="flex items-center gap-4 py-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f8f8f8] text-black/50">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{event.name}</p>
                  <p className="mt-1 truncate text-xs text-black/45">
                    /{event.slug} · {event.timezone_name}
                  </p>
                </div>
                <span className="hidden rounded-full bg-amber-50 px-3 py-1 text-xs font-bold capitalize text-amber-700 sm:inline-flex">
                  {event.status}
                </span>
                {(event.status === "draft" || event.status === "published") && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setGuestEvent(event)} className="rounded-full border border-teal-600 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50">Guests</button>
                    <button type="button" onClick={() => setEditingEvent(event)} className="inline-flex items-center cursor-pointer gap-2 rounded-full border border-black/15 px-4 py-2 text-sm font-semibold hover:border-black/40">
                      <FilePenLine className="h-4 w-4" /> Edit
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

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
      {guestEvent && <EventGuestPanel eventId={guestEvent.id} eventName={guestEvent.name} onClose={() => setGuestEvent(null)} />}
    </>
  );
}
