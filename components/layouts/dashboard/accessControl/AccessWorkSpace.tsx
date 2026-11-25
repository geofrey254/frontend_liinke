"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  MapPin,
  Plus,
} from "lucide-react";
import type { Event } from "@/lib/schemas/event-schema";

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

const getVenue = (event: Event) => {
  const e = event as EventExtras;
  return e.venue_name || e.venue || e.location || null;
};

export function formatStart(event: Event) {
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
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }
}

export function relativeUntil(startMs: number, now: number) {
  const mins = Math.max(1, Math.floor((startMs - now) / 60000));
  if (mins < 60) return `in ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `in ${hours} hr`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

export type Display = {
  label: string;
  hint?: string;
  tone: "live" | "upcoming" | "draft" | "neutral";
  rank: number; // used to sort: live first, drafts and ended last
};

export function getDisplay(event: Event, now: number): Display {
  if (event.status === "draft") {
    return { label: "Draft", tone: "draft", rank: 2 };
  }
  if (event.status !== "published") {
    return { label: event.status, tone: "neutral", rank: 3 };
  }
  if (!event.start_at) return { label: "Published", tone: "upcoming", rank: 1 };

  const start = new Date(event.start_at).getTime();
  if (Number.isNaN(start)) {
    return { label: "Published", tone: "upcoming", rank: 1 };
  }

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
      rank: 1,
    };
  }
  if (now <= end) return { label: "Live", tone: "live", rank: 0 };
  return { label: "Ended", tone: "neutral", rank: 3 };
}

export const BADGE_STYLES: Record<
  Display["tone"],
  { badge: string; dot: string }
> = {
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

export function StatusBadge({ display }: { display: Display }) {
  const styles = BADGE_STYLES[display.tone];
  return (
    <div className="flex items-center gap-2">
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

function SkeletonCards() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          aria-hidden="true"
          className="rounded-xl border border-black/10 bg-white p-5 shadow-sm"
        >
          <div className="h-6 w-20 animate-pulse rounded-md bg-black/5" />
          <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-black/5" />
          <div className="mt-5 space-y-2.5">
            <div className="h-3.5 w-2/3 animate-pulse rounded bg-black/5" />
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-black/5" />
          </div>
          <div className="mt-6 h-4 w-32 animate-pulse rounded bg-black/5" />
        </div>
      ))}
    </>
  );
}

export default function AccessWorkspace({
  organizationSlug,
}: {
  organizationSlug: string;
}) {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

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

  // Live first, then upcoming (soonest first), then drafts, then ended.
  const sortedEvents = useMemo(() => {
    return events
      .map((event) => ({ event, display: getDisplay(event, now) }))
      .sort((a, b) => {
        if (a.display.rank !== b.display.rank) {
          return a.display.rank - b.display.rank;
        }
        const aStart = a.event.start_at
          ? new Date(a.event.start_at).getTime()
          : Infinity;
        const bStart = b.event.start_at
          ? new Date(b.event.start_at).getTime()
          : Infinity;
        return aStart - bStart;
      });
  }, [events, now]);

  return (
    <section data-organization-slug={organizationSlug}>
      {/* Header */}
      <div className="pb-6">
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-tighter text-black">
          Which event are you securing?
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-black/55">
          Access levels, zones and permissions are set up separately for each
          event. Pick an event to get started.
        </p>
      </div>

      {error ? (
        <div className="flex flex-col items-center rounded-xl border border-black/10 bg-white px-4 py-16 text-center shadow-sm">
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
      ) : !isLoading && events.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-black/10 bg-white px-4 py-16 text-center shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f8f8f8] text-black/40">
            <CalendarDays className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-black">
            No events yet
          </h3>
          <p className="mt-1 max-w-sm text-sm leading-6 text-black/55">
            Create and publish an event first, then come back to set up its
            access.
          </p>
          <Link
            href={`/${organizationSlug}/events`}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Go to events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            <>
              <span className="sr-only">Loading events</span>
              <SkeletonCards />
            </>
          ) : (
            sortedEvents.map(({ event, display }) => {
              const startLabel = formatStart(event);
              const venue = getVenue(event);

              return (
                <Link
                  key={event.id}
                  href={`/${organizationSlug}/access-control/${event.slug}`}
                  className="group flex flex-col rounded-xl border-2 border-black bg-white p-5 shadow-sm  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition hover:-translate-y-0.5 hover:border-black hover:shadow-[4px_4px_0_0_#0d9488]"
                >
                  <StatusBadge display={display} />

                  <h3 className="mt-4 line-clamp-2 text-lg font-semibold leading-snug text-black">
                    {event.name}
                  </h3>

                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex items-start gap-2.5">
                      <dt className="sr-only">Date</dt>
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-black/40" />
                      <dd
                        className={
                          startLabel ? "text-black/75" : "text-black/40"
                        }
                      >
                        {startLabel ?? "Date not set"}
                      </dd>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <dt className="sr-only">Venue</dt>
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-black/40" />
                      <dd className={venue ? "text-black/75" : "text-black/40"}>
                        {venue ?? "Venue not set"}
                      </dd>
                    </div>
                  </dl>

                  <span className="mt-6 inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-teal-700">
                    Configure access
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </span>
                </Link>
              );
            })
          )}
        </div>
      )}

      {!isLoading && !error && events.length > 0 && (
        <p className="mt-6 text-sm text-black/55">
          Can&apos;t find an event? Make sure it has been created and published
          in{" "}
          <Link
            href={`/${organizationSlug}/events`}
            className="font-medium text-teal-700 hover:underline"
          >
            Events
          </Link>
          .
        </p>
      )}
    </section>
  );
}
