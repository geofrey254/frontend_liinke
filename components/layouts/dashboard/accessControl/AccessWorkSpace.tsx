"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  X,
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

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

function formatterFor(
  options: Intl.DateTimeFormatOptions,
  timeZone?: string | null,
) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      ...options,
      ...(timeZone ? { timeZone } : {}),
    });
  } catch {
    // Invalid timezone name: fall back to the viewer's timezone.
    return new Intl.DateTimeFormat("en-US", options);
  }
}

function parseStart(event: Event) {
  if (!event.start_at) return null;
  const date = new Date(event.start_at);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatStart(event: Event) {
  const date = parseStart(event);
  if (!date) return null;
  return formatterFor(
    {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    },
    event.timezone_name,
  ).format(date);
}

function dateParts(event: Event) {
  const date = parseStart(event);
  if (!date) return null;
  const parts = formatterFor(
    { month: "short", day: "numeric", weekday: "short" },
    event.timezone_name,
  ).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { month: get("month"), day: get("day"), weekday: get("weekday") };
}

export function relativeUntil(startMs: number, now: number) {
  const mins = Math.max(1, Math.floor((startMs - now) / 60000));
  if (mins < 60) return `in ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `in ${hours} hr`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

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
  live: { badge: "border-black bg-teal-600 text-white", dot: "bg-white" },
  upcoming: {
    badge: "border-teal-600 bg-white text-teal-700",
    dot: "bg-teal-600",
  },
  draft: {
    badge: "border-dashed border-black/40 bg-white text-black/60",
    dot: "bg-black/40",
  },
  neutral: {
    badge: "border-transparent bg-black/5 text-black/55",
    dot: "bg-black/35",
  },
};

export function StatusBadge({ display }: { display: Display }) {
  const styles = BADGE_STYLES[display.tone];
  return (
    <div className="flex flex-col items-end gap-1">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold capitalize ${styles.badge}`}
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
        <span className="text-xs text-black/50">{display.hint}</span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function DateTile({
  event,
  live,
  muted,
}: {
  event: Event;
  live: boolean;
  muted: boolean;
}) {
  const parts = dateParts(event);
  if (!parts) {
    return (
      <div className="flex h-[68px] w-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-black/30 text-center">
        <CalendarDays className="h-4 w-4 text-black/35" aria-hidden />
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-black/40">
          No date
        </span>
      </div>
    );
  }
  return (
    <div
      aria-hidden
      className={`w-16 shrink-0 overflow-hidden rounded-xl border-2 text-center ${
        muted ? "border-black/25 text-black/45" : "border-black text-black"
      }`}
    >
      <div
        className={`py-0.5 text-[10px] font-bold uppercase tracking-widest text-white ${
          live ? "bg-teal-600" : muted ? "bg-black/35" : "bg-black"
        }`}
      >
        {parts.month}
      </div>
      <div className="pt-1 text-2xl font-extrabold leading-none tabular-nums">
        {parts.day}
      </div>
      <div className="pb-1 text-[10px] font-medium uppercase text-black/50">
        {parts.weekday}
      </div>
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
          className="rounded-2xl border-2 border-black/10 bg-white p-5"
        >
          <div className="flex items-start justify-between">
            <div className="h-[68px] w-16 animate-pulse rounded-xl bg-black/5" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-black/5" />
          </div>
          <div className="mt-5 h-5 w-3/4 animate-pulse rounded bg-black/5" />
          <div className="mt-3 h-3.5 w-1/2 animate-pulse rounded bg-black/5" />
          <div className="mt-6 h-9 w-40 animate-pulse rounded-full bg-black/5" />
        </div>
      ))}
    </>
  );
}

function StateCard({
  icon,
  title,
  body,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-black/25 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-teal-600 text-white shadow-[4px_4px_0_0_#000]">
        {icon}
      </span>
      <h3 className="mt-6 text-lg font-semibold text-black">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-black/60">{body}</p>
      {children && <div className="mt-6 flex gap-2">{children}</div>}
    </div>
  );
}

const pillDark =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const pillOutline =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-black px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";

type Filter = "all" | "live" | "upcoming" | "draft" | "ended";

const filterOf = (tone: Display["tone"]): Exclude<Filter, "all"> =>
  tone === "neutral" ? "ended" : tone;

const FILTER_LABELS: Record<Filter, string> = {
  all: "All",
  live: "Live",
  upcoming: "Upcoming",
  draft: "Drafts",
  ended: "Ended",
};

/* ------------------------------------------------------------------ */
/* Workspace                                                           */
/* ------------------------------------------------------------------ */

export default function AccessWorkspace({
  organizationSlug,
}: {
  organizationSlug: string;
}) {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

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

  const counts = useMemo(() => {
    const c: Record<Filter, number> = {
      all: sortedEvents.length,
      live: 0,
      upcoming: 0,
      draft: 0,
      ended: 0,
    };
    sortedEvents.forEach(({ display }) => c[filterOf(display.tone)]++);
    return c;
  }, [sortedEvents]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedEvents.filter(({ event, display }) => {
      if (filter !== "all" && filterOf(display.tone) !== filter) return false;
      if (!q) return true;
      return (
        event.name.toLowerCase().includes(q) ||
        event.slug.toLowerCase().includes(q) ||
        (getVenue(event) ?? "").toLowerCase().includes(q)
      );
    });
  }, [sortedEvents, filter, query]);

  const chips = (Object.keys(FILTER_LABELS) as Filter[]).filter(
    (f) => f === "all" || counts[f] > 0,
  );
  const hasEvents = !isLoading && !error && events.length > 0;

  return (
    <section
      data-organization-slug={organizationSlug}
      className="flex flex-col gap-6"
    >
      {/* Header */}
      <header className="flex flex-col gap-5">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
            Which event are you securing?
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-black/60">
            Access levels, zones and permissions are set up separately for each
            event. Pick an event to get started.
          </p>
        </div>

        {hasEvents && (
          <dl className="flex w-fit max-w-full divide-x-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white shadow-[4px_4px_0_0_#0d9488]">
            {[
              { label: "Events", value: counts.all },
              { label: "Live now", value: counts.live, hot: counts.live > 0 },
              { label: "Upcoming", value: counts.upcoming },
            ].map((s) => (
              <div key={s.label} className="px-5 py-3">
                <dd
                  className={`flex items-center gap-2 text-2xl font-semibold leading-none tabular-nums ${
                    s.hot ? "text-teal-600" : "text-black"
                  }`}
                >
                  {s.hot && (
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-600 opacity-75 motion-reduce:animate-none" />
                      <span className="relative h-2 w-2 rounded-full bg-teal-600" />
                    </span>
                  )}
                  {s.value}
                </dd>
                <dt className="mt-1.5 text-xs text-black/60">{s.label}</dt>
              </div>
            ))}
          </dl>
        )}
      </header>

      {/* Filters + search */}
      {hasEvents && (events.length > 3 || chips.length > 2) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {chips.length > 2 ? (
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter events"
            >
              {chips.map((f) => {
                const on = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilter(f)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                      on
                        ? "border-black bg-black text-white"
                        : "border-black/15 bg-white text-black/70 hover:border-black hover:text-black"
                    }`}
                  >
                    {FILTER_LABELS[f]}
                    <span
                      className={`rounded-full px-1.5 text-xs tabular-nums ${
                        on ? "bg-white/20" : "bg-black/5"
                      }`}
                    >
                      {counts[f]}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span />
          )}

          {events.length > 3 && (
            <label className="relative block w-full sm:w-72">
              <span className="sr-only">Search events</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or venue"
                className="h-10 w-full rounded-full border border-black/15 bg-white pl-10 pr-9 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-black/50 hover:bg-black/5 hover:text-black"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>
          )}
        </div>
      )}

      {/* Content */}
      {error ? (
        <StateCard
          icon={<AlertCircle className="h-6 w-6" aria-hidden />}
          title="We couldn't load your events"
          body={error}
        >
          <button
            type="button"
            onClick={() => void loadEvents()}
            className={pillDark}
          >
            Try again
          </button>
        </StateCard>
      ) : !isLoading && events.length === 0 ? (
        <StateCard
          icon={<CalendarDays className="h-6 w-6" aria-hidden />}
          title="No events yet"
          body="Create and publish an event first, then come back to set up its access."
        >
          <Link href={`/${organizationSlug}/events`} className={pillDark}>
            <Plus className="h-4 w-4" aria-hidden />
            Go to events
          </Link>
        </StateCard>
      ) : isLoading ? (
        <div
          role="status"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <span className="sr-only">Loading events</span>
          <SkeletonCards />
        </div>
      ) : visible.length === 0 ? (
        <StateCard
          icon={<Search className="h-6 w-6" aria-hidden />}
          title="No matching events"
          body="Nothing fits that search or filter. Try something broader."
        >
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className={pillOutline}
          >
            Clear filters
          </button>
        </StateCard>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map(({ event, display }) => {
            const startLabel = formatStart(event);
            const venue = getVenue(event);
            const live = display.tone === "live";
            const muted = display.tone === "neutral";

            return (
              <li key={event.id} className="flex">
                <Link
                  href={`/${organizationSlug}/access-control/${event.slug}`}
                  className={`group flex w-full flex-col rounded-2xl border-2 bg-white p-5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                    live
                      ? "border-teal-600 shadow-[4px_4px_0_0_#0d9488]"
                      : muted
                        ? "border-black/20 hover:border-black"
                        : display.tone === "draft"
                          ? "border-dashed border-black/40 hover:-translate-y-0.5 hover:border-black hover:shadow-[4px_4px_0_0_#0d9488]"
                          : "border-black hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#0d9488]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <DateTile event={event} live={live} muted={muted} />
                    <StatusBadge display={display} />
                  </div>

                  <h3 className="mt-5 line-clamp-2 text-lg font-semibold leading-snug text-black">
                    {event.name}
                  </h3>

                  <dl className="mt-3 space-y-1.5 text-sm">
                    <div className="flex items-start gap-2.5">
                      <dt className="sr-only">Date</dt>
                      <CalendarDays
                        className="mt-0.5 h-4 w-4 shrink-0 text-black/35"
                        aria-hidden
                      />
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
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-black/35"
                        aria-hidden
                      />
                      <dd className={venue ? "text-black/75" : "text-black/40"}>
                        {venue ?? "Venue not set"}
                      </dd>
                    </div>
                  </dl>

                  <span className="mt-auto flex items-center justify-between gap-3 border-t-2 border-black/10 pt-4 text-sm font-semibold text-black">
                    <span className="mt-0 inline-flex items-center gap-2">
                      <ShieldCheck
                        className="h-4 w-4 text-teal-600"
                        aria-hidden
                      />
                      Configure access
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-white transition group-hover:bg-black">
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden
                      />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {hasEvents && (
        <p className="text-sm text-black/55">
          Can&apos;t find an event? Make sure it has been created and published
          in{" "}
          <Link
            href={`/${organizationSlug}/events`}
            className="font-semibold text-teal-700 underline underline-offset-4 hover:text-black"
          >
            Events
          </Link>
          .
        </p>
      )}
    </section>
  );
}
