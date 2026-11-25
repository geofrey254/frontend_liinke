"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  FilePenLine,
  MapPin,
  Plus,
  Search,
  Users,
  X,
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

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

function formatIn(
  date: Date,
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

function formatStart(event: Event) {
  const date = parseStart(event);
  if (!date) return null;
  return formatIn(
    date,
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
  const parts = formatIn(
    date,
    { month: "short", day: "numeric", weekday: "short" },
    event.timezone_name,
  ).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { month: get("month"), day: get("day"), weekday: get("weekday") };
}

function relativeUntil(startMs: number, now: number) {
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

type Group = "live" | "upcoming" | "ended" | "other";

type Display = {
  label: string;
  hint?: string;
  tone: "live" | "upcoming" | "draft" | "neutral";
  group: Group;
};

function getDisplay(event: Event, now: number): Display {
  if (event.status === "draft") {
    return { label: "Draft", tone: "draft", group: "other" };
  }
  if (event.status !== "published") {
    return { label: event.status, tone: "neutral", group: "other" };
  }
  const startDate = parseStart(event);
  if (!startDate) {
    return { label: "Published", tone: "upcoming", group: "upcoming" };
  }

  const start = startDate.getTime();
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
      group: "upcoming",
    };
  }
  if (now <= end) return { label: "Live", tone: "live", group: "live" };
  return { label: "Ended", tone: "neutral", group: "ended" };
}

const BADGE_STYLES: Record<Display["tone"], { badge: string; dot: string }> = {
  live: {
    badge: "border-black bg-teal-600 text-white",
    dot: "bg-white",
  },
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

function StatusBadge({ display }: { display: Display }) {
  const styles = BADGE_STYLES[display.tone];
  return (
    <div className="flex flex-col items-start gap-1">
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
        <span className="pl-1 text-xs text-black/50">{display.hint}</span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function DateTile({
  event,
  live,
  ended,
}: {
  event: Event;
  live: boolean;
  ended: boolean;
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
      className={`w-16 shrink-0 overflow-hidden rounded-xl border-2 text-center ${
        ended ? "border-black/25 text-black/45" : "border-black text-black"
      }`}
      aria-hidden
    >
      <div
        className={`py-0.5 text-[10px] font-bold uppercase tracking-widest text-white ${
          live ? "bg-teal-600" : ended ? "bg-black/35" : "bg-black"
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
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">Loading events</span>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          aria-hidden
          className="flex items-center gap-4 rounded-2xl border-2 border-black/10 p-4"
        >
          <div className="h-[68px] w-16 shrink-0 animate-pulse rounded-xl bg-black/5" />
          <div className="flex-1 space-y-2.5">
            <div className="h-4 w-56 max-w-full animate-pulse rounded bg-black/5" />
            <div className="h-3 w-40 max-w-full animate-pulse rounded bg-black/5" />
          </div>
          <div className="hidden h-7 w-24 animate-pulse rounded-full bg-black/5 sm:block" />
        </div>
      ))}
    </div>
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

const pillPrimary =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";
const pillDark =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const pillOutline =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-black px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";

function ModalOverlay({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Workspace                                                           */
/* ------------------------------------------------------------------ */

const GROUPS: { key: Group; title: string }[] = [
  { key: "live", title: "Happening now" },
  { key: "upcoming", title: "Coming up" },
  { key: "ended", title: "Past" },
];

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

  const closeModal = useCallback(() => {
    setEditingEvent(undefined);
    setIsCreateOpen(false);
    void loadEvents();
  }, [loadEvents]);

  const counts = useMemo(
    () => ({
      drafts: events.filter((e) => matchesTab(e, "drafts")).length,
      published: events.filter((e) => matchesTab(e, "published")).length,
      live: events.filter((e) => getDisplay(e, now).group === "live").length,
    }),
    [events, now],
  );

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = events
      .filter((event) => matchesTab(event, activeTab))
      .filter(
        (event) =>
          !q ||
          event.name.toLowerCase().includes(q) ||
          event.slug.toLowerCase().includes(q) ||
          (getVenue(event) ?? "").toLowerCase().includes(q),
      )
      .map((event) => ({
        event,
        display: getDisplay(event, now),
        startMs: parseStart(event)?.getTime() ?? Number.POSITIVE_INFINITY,
      }));
    // Soonest first; past events newest first; undated events last.
    return list.sort((a, b) =>
      a.display.group === "ended" && b.display.group === "ended"
        ? b.startMs - a.startMs
        : a.startMs - b.startMs,
    );
  }, [events, activeTab, query, now]);

  const tabHasEvents = counts[activeTab] > 0;
  const isSearching = query.trim().length > 0;

  const renderRow = ({
    event,
    display,
  }: {
    event: Event;
    display: Display;
  }) => {
    const canManage = event.status === "draft" || event.status === "published";
    const startLabel = formatStart(event);
    const venue = getVenue(event);
    const live = display.group === "live";
    const ended = display.group === "ended";

    return (
      <li
        key={event.id}
        className={`flex flex-col gap-4 rounded-2xl border-2 bg-white p-4 transition sm:flex-row sm:items-center ${
          live
            ? "border-teal-600 shadow-[4px_4px_0_0_#0d9488]"
            : ended
              ? "border-black/20 hover:border-black"
              : "border-black hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#0d9488]"
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <DateTile event={event} live={live} ended={ended} />

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <h3 className="truncate text-base font-semibold text-black">
                {event.name}
              </h3>
              <span className="truncate font-mono text-xs text-black/40">
                /{event.slug}
              </span>
            </div>
            <p
              className={`mt-1 truncate text-sm ${
                startLabel ? "text-black/75" : "text-black/40"
              }`}
            >
              {startLabel ?? "Date not set"}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-black/50">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden />
              <span className="truncate">{venue ?? "Venue not set"}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <StatusBadge display={display} />
          {canManage && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGuestEvent(event)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-teal-600 px-4 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <Users className="h-3.5 w-3.5" aria-hidden />
                Guests
              </button>
              <button
                type="button"
                onClick={() => setEditingEvent(event)}
                aria-label={`Edit ${event.name}`}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-black px-4 text-sm font-semibold text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <FilePenLine className="h-3.5 w-3.5" aria-hidden />
                Edit
              </button>
            </div>
          )}
        </div>
      </li>
    );
  };

  return (
    <>
      <section
        data-organization-slug={organizationSlug}
        className="flex flex-col gap-6"
      >
        {/* Header */}
        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
                Events
              </h2>
              <p className="mt-2 text-sm text-black/60">
                Finish drafts and manage the events you have published.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className={pillPrimary}
            >
              <Plus className="h-4 w-4" aria-hidden />
              Create event
            </button>
          </div>

          {!isLoading && !error && events.length > 0 && (
            <dl className="flex w-fit max-w-full divide-x-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white shadow-[4px_4px_0_0_#0d9488]">
              {[
                { label: "Published", value: counts.published },
                { label: "Drafts", value: counts.drafts },
                { label: "Live now", value: counts.live, hot: counts.live > 0 },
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

        {/* Tabs + search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Event status"
            className="inline-flex rounded-full border-2 border-black p-1"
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
                  className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                    selected
                      ? "bg-black text-white"
                      : "text-black/60 hover:text-black"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 text-xs tabular-nums ${
                      selected ? "bg-white/20" : "bg-black/5"
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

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
        </div>

        {/* Content */}
        <div role="tabpanel">
          {isLoading ? (
            <SkeletonCards />
          ) : error ? (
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
          ) : items.length === 0 ? (
            <StateCard
              icon={
                isSearching ? (
                  <Search className="h-6 w-6" aria-hidden />
                ) : (
                  <CalendarDays className="h-6 w-6" aria-hidden />
                )
              }
              title={
                isSearching && tabHasEvents
                  ? "No matching events"
                  : activeTab === "drafts"
                    ? "No drafts yet"
                    : "Your stage is empty"
              }
              body={
                isSearching && tabHasEvents
                  ? `Nothing in ${activeTab} matches "${query.trim()}". Try a different name or clear the search.`
                  : activeTab === "drafts"
                    ? "Save an event as a draft and it will show up here so you can finish it later."
                    : "Events appear here once they are published. Create one to get started."
              }
            >
              {isSearching && tabHasEvents ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className={pillOutline}
                >
                  Clear search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className={pillDark}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Create event
                </button>
              )}
            </StateCard>
          ) : activeTab === "drafts" ? (
            <ul className="flex flex-col gap-3">{items.map(renderRow)}</ul>
          ) : (
            <div className="flex flex-col gap-8">
              {GROUPS.map(({ key, title }) => {
                const rows = items.filter((i) => i.display.group === key);
                if (rows.length === 0) return null;
                return (
                  <section key={key} aria-label={title}>
                    <div className="mb-3 flex items-center gap-3">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-black">
                        {title}
                      </h3>
                      <span className="rounded-full bg-black px-2 py-0.5 text-xs font-semibold tabular-nums text-white">
                        {rows.length}
                      </span>
                      <span className="h-px flex-1 bg-black/15" />
                    </div>
                    <ul className="flex flex-col gap-3">
                      {rows.map(renderRow)}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {(editingEvent !== undefined || isCreateOpen) && (
        <ModalOverlay onClose={closeModal}>
          <EventsModal event={editingEvent} onClose={closeModal} />
        </ModalOverlay>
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
