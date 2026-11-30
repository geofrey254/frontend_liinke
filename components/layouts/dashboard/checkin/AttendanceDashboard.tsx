"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  Activity,
  ArrowDownToLine,
  CalendarDays,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  ShieldAlert,
  TicketCheck,
  Users,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type EventItem = { id: number; name: string; status: string };

type AttendanceRow = {
  id: number;
  guest_id: number;
  guest_name: string;
  email?: string | null;
  registration_status: string;
  checked_in_at: string | null;
};

type ScanOutcome = "accepted" | "rejected" | "duplicate";

type RecentScan = {
  id: number;
  guest_name: string;
  outcome: ScanOutcome;
  reason?: string | null;
  zone_name?: string | null;
  scanned_at: string;
};

type DashboardData = {
  eligible_guests: number;
  checked_in: number;
  not_checked_in: number;
  attendance_rate: number;
  accepted_scans: number;
  rejected_scans: number;
  duplicate_scans: number;
  zone_entries: number;
  recent_scans: RecentScan[];
};

type LoadState = "loading" | "ready" | "error";
type Filter = "all" | "checked-in" | "pending";

const PAGE_SIZE = 100;
const POLL_MS = 30_000;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function errorMessage(data: unknown, fallback: string) {
  return typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
    ? data.error
    : fallback;
}

function toMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function asList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (typeof data === "object" && data !== null && key in data) {
    const inner = (data as Record<string, unknown>)[key];
    if (Array.isArray(inner)) return inner as T[];
  }
  return [];
}

async function getJson(url: string, fallback: string): Promise<unknown> {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(errorMessage(data, fallback));
  return data;
}

async function fetchDashboard(eventId: string) {
  const [summary, roster] = await Promise.all([
    getJson(
      `/api/events/${eventId}/attendance/dashboard`,
      "Could not load attendance metrics.",
    ),
    getJson(
      `/api/events/${eventId}/attendance/roster`,
      "Could not load attendee records.",
    ),
  ]);
  return {
    summary: summary as DashboardData,
    roster: asList<AttendanceRow>(roster, "roster"),
  };
}

function formatDate(value?: string | null, withYear = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
    hour: "2-digit",
    minute: "2-digit",
  });
}

function humanize(value?: string | null) {
  if (!value) return "";
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "event"
  );
}

/** Quote a CSV cell and neutralise spreadsheet formulas (=, +, -, @). */
function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/* ------------------------------------------------------------------ */
/* Shared styles + small pieces                                        */
/* ------------------------------------------------------------------ */

const pillDark =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const pillPrimary =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";
const pillOutline =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-black px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const panel = "rounded-3xl border-2 border-black bg-white";

const OUTCOME: Record<
  ScanOutcome,
  { label: string; badge: string; bar: string; tile: string }
> = {
  accepted: {
    label: "Accepted",
    badge: "border-teal-600/40 bg-teal-50 text-teal-800",
    bar: "bg-teal-600",
    tile: "bg-teal-50 text-teal-800",
  },
  duplicate: {
    label: "Duplicate",
    badge: "border-amber-500/50 bg-amber-50 text-amber-800",
    bar: "bg-amber-400",
    tile: "bg-amber-50 text-amber-800",
  },
  rejected: {
    label: "Rejected",
    badge: "border-red-400/50 bg-red-50 text-red-700",
    bar: "bg-red-500",
    tile: "bg-red-50 text-red-700",
  },
};

function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <RefreshCw className={`${className} animate-spin`} aria-hidden />;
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
      {children && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  hint: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border-2 border-black/15 bg-white p-5 transition hover:border-black hover:shadow-[4px_4px_0_0_#0d9488]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-black/60">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-black bg-teal-600 text-white">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      <p className="mt-4 text-3xl font-extrabold tabular-nums tracking-tight text-black">
        {value.toLocaleString("en-US")}
      </p>
      <p className="mt-1 text-xs text-black/55">{hint}</p>
    </div>
  );
}

function Skeleton({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-2xl bg-black/5 ${className}`}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function AttendanceDashboard() {
  const params = useParams<{ organizationSlug: string }>();
  const slug = params.organizationSlug;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsState, setEventsState] = useState<LoadState>("loading");
  const [eventsError, setEventsError] = useState("");
  const [eventsReload, setEventsReload] = useState(0);
  const [eventId, setEventId] = useState("");

  const [summary, setSummary] = useState<DashboardData | null>(null);
  const [roster, setRoster] = useState<AttendanceRow[]>([]);
  const [dataState, setDataState] = useState<LoadState>("loading");
  const [dataError, setDataError] = useState("");
  const [dataReload, setDataReload] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [live, setLive] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const eventIdRef = useRef("");
  useEffect(() => {
    eventIdRef.current = eventId;
  }, [eventId]);

  const selectedEvent = events.find((event) => String(event.id) === eventId);

  /* ---------------------------- Loading ---------------------------- */

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getJson(
          "/api/scanning/events",
          "Could not load events.",
        );
        if (!active) return;
        const list = asList<EventItem>(data, "events");
        setEvents(list);
        setEventId((current) =>
          current && list.some((event) => String(event.id) === current)
            ? current
            : list[0]
              ? String(list[0].id)
              : "",
        );
        setEventsState("ready");
      } catch (error) {
        if (!active) return;
        setEventsError(toMessage(error, "Could not load events."));
        setEventsState("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [eventsReload]);

  // Initial load for an event. Ignored if the event changes mid-request.
  useEffect(() => {
    if (!eventId) return;
    let active = true;
    (async () => {
      try {
        const data = await fetchDashboard(eventId);
        if (!active) return;
        setSummary(data.summary);
        setRoster(data.roster);
        setUpdatedAt(new Date());
        setRefreshError("");
        setDataState("ready");
      } catch (error) {
        if (!active) return;
        setDataError(toMessage(error, "Could not load attendance."));
        setDataState("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [eventId, dataReload]);

  /** Re-fetch without flashing the skeleton. Keeps old data if it fails. */
  const refresh = useCallback(async (showSpinner: boolean) => {
    const id = eventIdRef.current;
    if (!id) return;
    if (showSpinner) setRefreshing(true);
    try {
      const data = await fetchDashboard(id);
      if (eventIdRef.current !== id) return;
      setSummary(data.summary);
      setRoster(data.roster);
      setUpdatedAt(new Date());
      setRefreshError("");
      setDataState("ready");
    } catch (error) {
      if (eventIdRef.current !== id) return;
      setRefreshError(toMessage(error, "Could not refresh attendance."));
    } finally {
      if (showSpinner) setRefreshing(false);
    }
  }, []);

  // The page promises live monitoring, so poll while it is visible.
  useEffect(() => {
    if (!live || !eventId || dataState !== "ready") return;
    const timer = setInterval(() => {
      if (!document.hidden) void refresh(false);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [live, eventId, dataState, refresh]);

  /* ---------------------------- Derived ---------------------------- */

  const eligible = summary?.eligible_guests ?? 0;
  const checkedIn = summary?.checked_in ?? 0;
  const rate =
    eligible > 0
      ? Math.min(100, Math.max(0, Math.round((checkedIn / eligible) * 100)))
      : 0;

  const counts = useMemo(() => {
    const arrived = roster.filter((row) => row.checked_in_at).length;
    return {
      all: roster.length,
      "checked-in": arrived,
      pending: roster.length - arrived,
    };
  }, [roster]);

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return roster.filter((row) => {
      const matches =
        !q ||
        row.guest_name.toLowerCase().includes(q) ||
        (row.email ?? "").toLowerCase().includes(q);
      const arrived = Boolean(row.checked_in_at);
      return (
        matches &&
        (filter === "all" || (filter === "checked-in" ? arrived : !arrived))
      );
    });
  }, [roster, search, filter]);

  const outcomeTotal =
    (summary?.accepted_scans ?? 0) +
    (summary?.duplicate_scans ?? 0) +
    (summary?.rejected_scans ?? 0);

  /* ---------------------------- Actions ---------------------------- */

  function selectEvent(next: string) {
    setEventId(next);
    setSummary(null);
    setRoster([]);
    setDataState("loading");
    setRefreshError("");
    setUpdatedAt(null);
    setSearch("");
    setFilter("all");
    setVisibleCount(PAGE_SIZE);
  }

  function exportCsv() {
    const header = [
      "Guest name",
      "Email",
      "Status",
      "Checked in at",
      "Registration status",
    ];
    const body = visibleRows.map((row) => [
      row.guest_name,
      row.email ?? "",
      row.checked_in_at ? "Checked in" : "Not checked in",
      formatDate(row.checked_in_at, true) ?? "",
      humanize(row.registration_status),
    ]);
    const csv = [header, ...body]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    // The BOM makes Excel read the file as UTF-8 (names with accents).
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugify(selectedEvent?.name ?? `event-${eventId}`)}-attendance.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  /* ----------------------------- Render ----------------------------- */

  const header = (
    <header className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
            Attendance
          </h2>
          <p className="mt-2 max-w-xl text-sm text-black/60">
            Watch guests arrive, review entry attempts and see who is still
            expected.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void refresh(true)}
            disabled={!eventId || refreshing || dataState !== "ready"}
            className={pillOutline}
          >
            {refreshing ? (
              <Spinner />
            ) : (
              <RefreshCw className="h-4 w-4" aria-hidden />
            )}
            Refresh
          </button>
          <Link href={`/${slug}/check-in`} className={pillPrimary}>
            <TicketCheck className="h-4 w-4" aria-hidden />
            Open scanner
          </Link>
        </div>
      </div>

      {eventsState === "ready" && events.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <label className="flex w-full items-center gap-2 sm:w-auto">
            <span className="text-sm font-medium text-black/60">Event</span>
            <select
              value={eventId}
              onChange={(event) => selectEvent(event.target.value)}
              className="h-10 min-w-[14rem] flex-1 cursor-pointer rounded-full border-2 border-black bg-white px-4 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-teal-600/30 sm:flex-none"
            >
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name} ({humanize(event.status)})
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-black/60">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={live}
                onChange={(event) => setLive(event.target.checked)}
                className="h-4 w-4 accent-teal-600"
              />
              Auto-refresh
            </label>
            {updatedAt && (
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={`h-2 w-2 rounded-full ${live ? "bg-teal-500" : "bg-black/25"}`}
                />
                Updated{" "}
                {updatedAt.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>
        </div>
      )}
    </header>
  );

  if (eventsState === "loading") {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div role="status" className="flex flex-col gap-4">
          <span className="sr-only">Loading events</span>
          <Skeleton className="h-40 rounded-3xl" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (eventsState === "error") {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <StateCard
          icon={<X className="h-6 w-6" aria-hidden />}
          title="We couldn't load your events"
          body={eventsError}
        >
          <button
            type="button"
            className={pillDark}
            onClick={() => {
              setEventsState("loading");
              setEventsReload((n) => n + 1);
            }}
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </button>
        </StateCard>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <StateCard
          icon={<CalendarDays className="h-6 w-6" aria-hidden />}
          title="No events to track yet"
          body="Attendance appears here once you have an event with approved guests."
        >
          <Link href={`/${slug}/events`} className={pillDark}>
            Go to events
          </Link>
        </StateCard>
      </div>
    );
  }

  const shown = visibleRows.slice(0, visibleCount);
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "checked-in", label: "Checked in" },
    { id: "pending", label: "Not yet" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {header}

      {refreshError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-red-400/60 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span>{refreshError} Showing the last data we loaded.</span>
          <button
            type="button"
            onClick={() => void refresh(true)}
            className="cursor-pointer font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {dataState === "loading" ? (
        <div role="status" className="flex flex-col gap-4">
          <span className="sr-only">Loading attendance</span>
          <Skeleton className="h-40 rounded-3xl" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      ) : dataState === "error" ? (
        <StateCard
          icon={<X className="h-6 w-6" aria-hidden />}
          title="We couldn't load attendance"
          body={dataError}
        >
          <button
            type="button"
            className={pillDark}
            onClick={() => {
              setDataState("loading");
              setDataReload((n) => n + 1);
            }}
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </button>
        </StateCard>
      ) : (
        <>
          {/* Progress */}
          <section
            aria-label="Attendance progress"
            className={`${panel} p-5 shadow-[6px_6px_0_0_#0d9488] md:p-6`}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-black/60">
                  {selectedEvent?.name}
                </p>
                <p className="mt-1 text-[clamp(2.5rem,6vw,4rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums text-black">
                  {rate}%
                  <span className="ml-3 text-base font-semibold tracking-normal text-black/55">
                    have arrived
                  </span>
                </p>
              </div>
              <p className="text-sm text-black/60">
                <strong className="font-semibold text-black">
                  {checkedIn.toLocaleString("en-US")}
                </strong>{" "}
                of {eligible.toLocaleString("en-US")} eligible guests
              </p>
            </div>
            <div
              role="progressbar"
              aria-label="Guests checked in"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={rate}
              className="mt-5 h-4 overflow-hidden rounded-full border-2 border-black bg-white"
            >
              <div
                className="h-full bg-teal-600 transition-[width] duration-500 motion-reduce:transition-none"
                style={{ width: `${rate}%` }}
              />
            </div>
          </section>

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Eligible guests"
              value={eligible}
              hint="Approved registrations"
              icon={Users}
            />
            <StatCard
              label="Checked in"
              value={checkedIn}
              hint="Each guest counted once"
              icon={CheckCircle2}
            />
            <StatCard
              label="Yet to arrive"
              value={summary?.not_checked_in ?? 0}
              hint="Eligible, not checked in"
              icon={Clock3}
            />
            <StatCard
              label="Zone entries"
              value={summary?.zone_entries ?? 0}
              hint="Accepted scans at security zones"
              icon={ShieldAlert}
            />
          </div>

          {/* Scans */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className={`${panel} flex flex-col gap-5 p-5 md:p-6`}>
              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-black">
                  Scan outcomes
                </h3>
                <p className="mt-1 text-sm text-black/60">
                  Every scan recorded for this event.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(["accepted", "duplicate", "rejected"] as const).map((key) => {
                  const value = summary?.[`${key}_scans` as const] ?? 0;
                  return (
                    <div
                      key={key}
                      className={`rounded-2xl p-3.5 ${OUTCOME[key].tile}`}
                    >
                      <p className="text-2xl font-extrabold tabular-nums">
                        {value.toLocaleString("en-US")}
                      </p>
                      <p className="mt-1 text-xs font-medium opacity-80">
                        {OUTCOME[key].label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {outcomeTotal > 0 && (
                <div
                  role="img"
                  aria-label={`${summary?.accepted_scans ?? 0} accepted, ${summary?.duplicate_scans ?? 0} duplicate, ${summary?.rejected_scans ?? 0} rejected`}
                  className="flex h-3 overflow-hidden rounded-full border-2 border-black"
                >
                  {(["accepted", "duplicate", "rejected"] as const).map(
                    (key) => {
                      const value = summary?.[`${key}_scans` as const] ?? 0;
                      return value > 0 ? (
                        <span
                          key={key}
                          className={OUTCOME[key].bar}
                          style={{ width: `${(value / outcomeTotal) * 100}%` }}
                        />
                      ) : null;
                    },
                  )}
                </div>
              )}

              <p className="rounded-2xl bg-black/[0.04] p-3.5 text-xs leading-5 text-black/60">
                A guest counts once toward attendance. Scans at other authorized
                zones are tracked as zone entries and don&apos;t raise the
                checked-in total.
              </p>
            </section>

            <section className={`${panel} p-5 md:p-6`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight text-black">
                    Recent scans
                  </h3>
                  <p className="mt-1 text-sm text-black/60">
                    The latest entry attempts.
                  </p>
                </div>
                <Activity className="h-5 w-5 text-teal-600" aria-hidden />
              </div>

              {(summary?.recent_scans ?? []).length === 0 ? (
                <p className="py-10 text-center text-sm text-black/50">
                  No scans yet. They appear here as guests are checked in.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-black/10">
                  {(summary?.recent_scans ?? []).slice(0, 7).map((scan) => {
                    const style = OUTCOME[scan.outcome] ?? OUTCOME.rejected;
                    return (
                      <li
                        key={scan.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-black">
                            {scan.guest_name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-black/55">
                            {scan.zone_name || "Main entry"}
                            {formatDate(scan.scanned_at)
                              ? `, ${formatDate(scan.scanned_at)}`
                              : ""}
                          </p>
                          {scan.outcome !== "accepted" && scan.reason && (
                            <p className="mt-0.5 truncate text-xs text-black/55">
                              {humanize(scan.reason)}
                            </p>
                          )}
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                        >
                          {style.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* Register */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-black">
                  Attendee register
                </h3>
                <p className="mt-1 text-sm text-black/60">
                  {counts.all.toLocaleString("en-US")} eligible{" "}
                  {counts.all === 1 ? "guest" : "guests"}
                </p>
              </div>
              <button
                type="button"
                onClick={exportCsv}
                disabled={visibleRows.length === 0}
                className={pillOutline}
              >
                <ArrowDownToLine className="h-4 w-4" aria-hidden />
                Export {filter === "all" && !search.trim() ? "all" : "these"} as
                CSV
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="relative block w-full sm:max-w-sm sm:flex-1">
                <span className="sr-only">Search attendees</span>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Search name or email"
                  className="h-10 w-full rounded-full border border-black/15 bg-white pl-10 pr-9 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-black/50 hover:bg-black/5 hover:text-black"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </label>

              <div
                role="radiogroup"
                aria-label="Filter guests"
                className="flex gap-1 rounded-full border-2 border-black bg-white p-1"
              >
                {filters.map((item) => {
                  const active = filter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setFilter(item.id);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                        active
                          ? "bg-black text-white"
                          : "text-black/65 hover:bg-black/5"
                      }`}
                    >
                      {item.label}{" "}
                      <span
                        className={active ? "text-white/70" : "text-black/40"}
                      >
                        {counts[item.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleRows.length === 0 ? (
              <StateCard
                icon={
                  roster.length ? (
                    <Search className="h-6 w-6" aria-hidden />
                  ) : (
                    <Users className="h-6 w-6" aria-hidden />
                  )
                }
                title={
                  roster.length ? "No matching guests" : "No eligible guests"
                }
                body={
                  roster.length
                    ? "Nobody matches this search and filter. Try a different name or clear the filters."
                    : "Guests appear here once their registration is approved."
                }
              >
                {roster.length > 0 && (
                  <button
                    type="button"
                    className={pillOutline}
                    onClick={() => {
                      setSearch("");
                      setFilter("all");
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </StateCard>
            ) : (
              <div className="overflow-hidden rounded-3xl border-2 border-black bg-white">
                <div
                  aria-hidden
                  className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_9rem] gap-4 border-b-2 border-black bg-black px-5 py-3 text-xs font-semibold text-white/70 md:grid"
                >
                  <span>Guest</span>
                  <span>Check-in time</span>
                  <span>Status</span>
                </div>
                <ul className="divide-y divide-black/10">
                  {shown.map((row) => {
                    const arrived = Boolean(row.checked_in_at);
                    return (
                      <li
                        key={row.id}
                        className="grid items-center gap-x-4 gap-y-1.5 px-5 py-3.5 transition hover:bg-teal-50/50 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_9rem]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-black">
                            {row.guest_name}
                          </p>
                          <p className="truncate text-sm text-black/55">
                            {row.email || "No email address"}
                          </p>
                        </div>
                        <p className="text-sm text-black/60">
                          {formatDate(row.checked_in_at) ?? "Not yet"}
                        </p>
                        <span
                          className={`w-fit rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            arrived
                              ? "border-teal-600/40 bg-teal-50 text-teal-800"
                              : "border-amber-500/50 bg-amber-50 text-amber-800"
                          }`}
                        >
                          {arrived ? "Checked in" : "Awaiting arrival"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {visibleRows.length > shown.length && (
                  <div className="flex justify-center border-t border-black/10 p-4">
                    <button
                      type="button"
                      className={pillOutline}
                      onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                    >
                      Show{" "}
                      {Math.min(PAGE_SIZE, visibleRows.length - shown.length)}{" "}
                      more
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
