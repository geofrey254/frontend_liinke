"use client";

import { useCallback, useEffect, useState } from "react";
import type { Event } from "@/lib/schemas/event-schema";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type Phase = "live" | "upcoming" | "ended" | "draft" | "other";

export type EventRow = {
  id: number;
  name: string;
  status: string;
  phase: Phase;
  startMs: number | null;
  startAt: string | null;
  timezone: string | null;
  venue: string | null;
  capacity: number | null;
  /** From the attendance dashboard. null when it wasn't loaded. */
  eligible: number | null;
  checkedIn: number | null;
};

export type ScanOutcome = "accepted" | "rejected" | "duplicate";

export type ScanRow = {
  id: number;
  eventId: number;
  eventName: string;
  guestName: string;
  outcome: ScanOutcome;
  reason: string | null;
  zoneName: string | null;
  scannedAt: string;
};

export type DayBucket = { date: Date; count: number };

export type FocusHealth = {
  event: EventRow;
  activePasses: number | null;
  activeZones: number | null;
};

export type OverviewData = {
  events: EventRow[];
  live: EventRow[];
  upcoming: EventRow[];
  focus: FocusHealth | null;
  /** 60 daily buckets, oldest first, ending today. */
  daily: DayBucket[];
  today: number;
  expectedGuests: number;
  liveArrived: number;
  liveEligible: number;
  team: { members: number | null; pending: number | null };
  scans: ScanRow[];
  /** Sections that failed to load. The rest of the dashboard still renders. */
  missing: string[];
};

type AttendanceDashboardApi = {
  eligible_guests?: number;
  checked_in?: number;
  recent_scans?: {
    id: number;
    guest_name: string;
    outcome: ScanOutcome;
    reason?: string | null;
    zone_name?: string | null;
    scanned_at: string;
  }[];
};

type RosterRowApi = { checked_in_at: string | null };
type MemberApi = { status?: string };
type InvitationApi = { status?: string };
type PassApi = { status?: string };
type ZoneApi = { is_active?: boolean };

/* ------------------------------------------------------------------ */
/* Constants + helpers                                                 */
/* ------------------------------------------------------------------ */

export const LOOKBACK_DAYS = 60;
const POLL_MS = 60_000;
const DAY_MS = 24 * 60 * 60 * 1000;
// Same rule the Events page uses for events without an end time.
const FALLBACK_DURATION_MS = 3 * 60 * 60 * 1000;
const MAX_UPCOMING_LOOKUPS = 5;
const MAX_ENDED_LOOKUPS = 6;

function errorMessage(data: unknown, fallback: string) {
  return typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
    ? data.error
    : fallback;
}

function asList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (typeof data === "object" && data !== null && key in data) {
    const inner = (data as Record<string, unknown>)[key];
    if (Array.isArray(inner)) return inner as T[];
  }
  return [];
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(errorMessage(data, "Request failed."));
  return data;
}

function getPhase(
  event: Event,
  now: number,
): { phase: Phase; start: number | null } {
  const start = event.start_at ? new Date(event.start_at).getTime() : NaN;
  const hasStart = !Number.isNaN(start);

  if (event.status === "draft")
    return { phase: "draft", start: hasStart ? start : null };
  if (event.status !== "published")
    return { phase: "other", start: hasStart ? start : null };
  if (!hasStart) return { phase: "upcoming", start: null };

  const rawEnd = event.end_at ? new Date(event.end_at).getTime() : NaN;
  const end = Number.isNaN(rawEnd) ? start + FALLBACK_DURATION_MS : rawEnd;

  if (now < start) return { phase: "upcoming", start };
  if (now <= end) return { phase: "live", start };
  return { phase: "ended", start };
}

function toRow(event: Event, now: number): EventRow {
  const { phase, start } = getPhase(event, now);
  return {
    id: event.id,
    name: event.name,
    status: event.status,
    phase,
    startMs: start,
    startAt: event.start_at,
    timezone: event.timezone_name,
    venue: event.venue_name,
    capacity: event.capacity,
    eligible: null,
    checkedIn: null,
  };
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function buildDaily(rosters: RosterRowApi[][], now: Date): DayBucket[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days: DayBucket[] = [];
  for (let i = LOOKBACK_DAYS - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.push({ date, count: 0 });
  }
  const index = new Map(days.map((day, i) => [dayKey(day.date), i]));
  for (const roster of rosters) {
    for (const row of roster) {
      if (!row.checked_in_at) continue;
      const at = new Date(row.checked_in_at);
      if (Number.isNaN(at.getTime())) continue;
      const i = index.get(dayKey(at));
      if (i !== undefined) days[i].count += 1;
    }
  }
  return days;
}

/** Sum of the last `days` buckets, and of the `days` before those. */
export function periodTotals(daily: DayBucket[], days: number) {
  const sum = (items: DayBucket[]) =>
    items.reduce((total, item) => total + item.count, 0);
  return {
    current: sum(daily.slice(-days)),
    previous: sum(daily.slice(-days * 2, -days)),
  };
}

/* ------------------------------------------------------------------ */
/* Data loading                                                        */
/* ------------------------------------------------------------------ */

async function fetchOverview(): Promise<OverviewData> {
  const nowDate = new Date();
  const now = nowDate.getTime();
  const missing: string[] = [];

  const [eventsResult, membersResult, invitesResult] = await Promise.allSettled(
    [
      getJson("/api/events"),
      getJson("/api/team-members"),
      getJson("/api/team-invitations"),
    ],
  );

  // Without events there is nothing to show.
  if (eventsResult.status === "rejected") throw eventsResult.reason;

  const events = asList<Event>(eventsResult.value, "events").map((event) =>
    toRow(event, now),
  );

  /* Which events are worth looking at in detail */
  const live = events.filter((e) => e.phase === "live");
  const upcoming = events
    .filter((e) => e.phase === "upcoming")
    .sort((a, b) => (a.startMs ?? Infinity) - (b.startMs ?? Infinity));
  const endedRecent = events
    .filter(
      (e) =>
        e.phase === "ended" &&
        e.startMs !== null &&
        e.startMs >= now - LOOKBACK_DAYS * DAY_MS,
    )
    .sort((a, b) => (b.startMs ?? 0) - (a.startMs ?? 0));

  const dashboardTargets = [
    ...live,
    ...upcoming.slice(0, MAX_UPCOMING_LOOKUPS),
    ...endedRecent.slice(0, MAX_ENDED_LOOKUPS),
  ];
  // Only events that have started can have check-ins.
  const rosterTargets = [...live, ...endedRecent.slice(0, MAX_ENDED_LOOKUPS)];

  const focusEvent = live[0] ?? upcoming[0] ?? endedRecent[0] ?? null;

  const [dashboards, rosters, passesResult, zonesResult] = await Promise.all([
    Promise.allSettled(
      dashboardTargets.map((e) =>
        getJson(`/api/events/${e.id}/attendance/dashboard`),
      ),
    ),
    Promise.allSettled(
      rosterTargets.map((e) =>
        getJson(`/api/events/${e.id}/attendance/roster`),
      ),
    ),
    focusEvent
      ? Promise.allSettled([
          getJson(`/api/pass-manager/events/${focusEvent.id}/passes`),
        ])
      : Promise.resolve(null),
    focusEvent
      ? Promise.allSettled([
          getJson(`/api/events/${focusEvent.id}/security-zones`),
        ])
      : Promise.resolve(null),
  ]);

  /* Attendance dashboards: guest counts + recent scans */
  const scans: ScanRow[] = [];
  let dashboardFailures = 0;
  dashboards.forEach((result, i) => {
    const event = dashboardTargets[i];
    if (result.status === "rejected") {
      dashboardFailures += 1;
      return;
    }
    const data = result.value as AttendanceDashboardApi;
    const row = events.find((e) => e.id === event.id);
    if (row) {
      row.eligible = Number(data?.eligible_guests ?? 0);
      row.checkedIn = Number(data?.checked_in ?? 0);
    }
    for (const scan of data?.recent_scans ?? []) {
      scans.push({
        id: scan.id,
        eventId: event.id,
        eventName: event.name,
        guestName: scan.guest_name,
        outcome: scan.outcome,
        reason: scan.reason ?? null,
        zoneName: scan.zone_name ?? null,
        scannedAt: scan.scanned_at,
      });
    }
  });
  if (dashboardFailures > 0) missing.push("guest counts");
  scans.sort(
    (a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime(),
  );

  /* Check-in history */
  const rosterData: RosterRowApi[][] = [];
  let rosterFailures = 0;
  for (const result of rosters) {
    if (result.status === "fulfilled")
      rosterData.push(asList<RosterRowApi>(result.value, "roster"));
    else rosterFailures += 1;
  }
  if (rosterFailures > 0) missing.push("check-in history");
  const daily = buildDaily(rosterData, nowDate);

  /* Team */
  let members: number | null = null;
  if (membersResult.status === "fulfilled") {
    members = asList<MemberApi>(membersResult.value, "data").filter(
      (m) => !m.status || m.status === "active",
    ).length;
  } else missing.push("team");

  let pending: number | null = null;
  if (invitesResult.status === "fulfilled") {
    pending = asList<InvitationApi>(invitesResult.value, "data").filter(
      (i) => i.status === "pending",
    ).length;
  } else missing.push("invitations");

  /* Focus event readiness */
  let focus: FocusHealth | null = null;
  if (focusEvent) {
    const row = events.find((e) => e.id === focusEvent.id) ?? focusEvent;
    let activePasses: number | null = null;
    let activeZones: number | null = null;

    const passes = passesResult?.[0];
    if (passes?.status === "fulfilled") {
      activePasses = asList<PassApi>(passes.value, "passes").filter(
        (p) => p.status === "active",
      ).length;
    } else missing.push("passes");

    const zones = zonesResult?.[0];
    if (zones?.status === "fulfilled") {
      activeZones = asList<ZoneApi>(zones.value, "zones").filter(
        (z) => z.is_active !== false,
      ).length;
    } else missing.push("security zones");

    focus = { event: row, activePasses, activeZones };
  }

  const active = [...live, ...upcoming];
  const liveEligible = live.reduce((sum, e) => sum + (e.eligible ?? 0), 0);

  return {
    events,
    live,
    upcoming,
    focus,
    daily,
    today: daily[daily.length - 1]?.count ?? 0,
    expectedGuests: active.reduce((sum, e) => sum + (e.eligible ?? 0), 0),
    liveArrived: live.reduce((sum, e) => sum + (e.checkedIn ?? 0), 0),
    liveEligible,
    team: { members, pending },
    scans: scans.slice(0, 8),
    missing,
  };
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: OverviewData; updatedAt: Date };

export function useOverview() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await fetchOverview();
        if (!active) return;
        setState({ status: "ready", data, updatedAt: new Date() });
        setRefreshError("");
      } catch (error) {
        if (!active) return;
        const message =
          error instanceof Error
            ? error.message
            : "Could not load the dashboard.";
        // A failed background refresh keeps the data already on screen.
        setState((current) =>
          current.status === "ready" ? current : { status: "error", message },
        );
        setRefreshError(message);
      } finally {
        if (active) setRefreshing(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  // Keep the numbers fresh while the tab is open and visible.
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) setReloadKey((key) => key + 1);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setReloadKey((key) => key + 1);
  }, []);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setReloadKey((key) => key + 1);
  }, []);

  return { state, refreshing, refreshError, refresh, retry };
}
