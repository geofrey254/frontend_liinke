"use client";

import {
  CalendarDays,
  QrCode,
  RefreshCw,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useOrganization } from "../organization-provider";
import { CheckInActivityChart } from "./CheckInActivityChart";
import { DashboardActionBanner } from "./DashboardActionBanner";
import { LiveActivityCard } from "./LiveActivityCard";
import { MetricCard } from "./MetricCard";
import { OperationsHealthCard } from "./OperationsHealthCard";
import { UpcomingEventsCard } from "./UpcomingEventsCard";
import { periodTotals, useOverview, type OverviewData } from "./dashboardData";
import {
  Skeleton,
  Spinner,
  StateCard,
  fmt,
  formatInZone,
  pillDark,
  pillOutline,
} from "./UI";

function buildHeadline(data: OverviewData, orgName: string) {
  if (data.events.length === 0) {
    return {
      title: `Welcome to ${orgName}.`,
      sub: "Create your first event to start tracking guests and arrivals.",
    };
  }
  if (data.live.length > 0) {
    const n = data.live.length;
    return {
      title: n === 1 ? "1 event is live." : `${n} events are live.`,
      sub: `${fmt(data.liveArrived)} of ${fmt(data.liveEligible)} expected guests have arrived so far.`,
    };
  }
  const next = data.upcoming[0];
  if (next) {
    const when = formatInZone(
      next.startAt,
      { weekday: "short", month: "short", day: "numeric" },
      next.timezone,
    );
    return {
      title: "Nothing live right now.",
      sub: `Next up: ${next.name}${when ? `, ${when}` : ""}.`,
    };
  }
  return {
    title: "Nothing live right now.",
    sub: "No upcoming events are scheduled. Publish one to see it here.",
  };
}

function MetricsGrid({ data, slug }: { data: OverviewData; slug: string }) {
  const week = periodTotals(data.daily, 7);
  const weekChange =
    week.previous > 0
      ? Math.round(((week.current - week.previous) / week.previous) * 100)
      : null;

  const activeCount = data.live.length + data.upcoming.length;
  const nextUpcoming = data.upcoming[0];

  const liveDescription =
    data.live.length > 0
      ? `${fmt(data.liveArrived)} of ${fmt(data.liveEligible)} guests arrived`
      : nextUpcoming
        ? `Next: ${nextUpcoming.name}`
        : "Nothing scheduled";

  const { members, pending } = data.team;

  return (
    <section
      aria-label="Key numbers"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <MetricCard
        label="Check-ins, last 7 days"
        value={fmt(week.current)}
        description={`${fmt(data.today)} today`}
        icon={QrCode}
        href={`/${slug}/attendance`}
        badge={
          weekChange !== null
            ? {
                text: `${weekChange >= 0 ? "+" : ""}${weekChange}%`,
                tone: weekChange >= 0 ? "good" : "bad",
              }
            : null
        }
      />
      <MetricCard
        label="Expected guests"
        value={fmt(data.expectedGuests)}
        description={
          activeCount === 0
            ? "No live or upcoming events"
            : `Across ${activeCount} active ${activeCount === 1 ? "event" : "events"}`
        }
        icon={Users}
        href={`/${slug}/guests`}
      />
      <MetricCard
        label="Live events"
        value={fmt(data.live.length)}
        description={liveDescription}
        icon={CalendarDays}
        href={`/${slug}/events`}
        badge={data.live.length > 0 ? { text: "Live now", tone: "good" } : null}
      />
      <MetricCard
        label="Team members"
        value={members === null ? "-" : fmt(members)}
        description={
          pending === null
            ? "Invitations unavailable"
            : pending === 0
              ? "No pending invitations"
              : `${fmt(pending)} ${pending === 1 ? "invitation" : "invitations"} pending`
        }
        icon={Shield}
        href={`/${slug}/team`}
        badge={
          pending !== null && pending > 0
            ? { text: `${pending} pending`, tone: "neutral" }
            : null
        }
      />
    </section>
  );
}

function LoadingState() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Loading your dashboard</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Skeleton className="h-80 rounded-3xl" />
        <Skeleton className="h-80 rounded-3xl" />
      </div>
    </div>
  );
}

export default function DashboardOverview() {
  const { organization } = useOrganization();
  const slug = organization.slug;
  const { state, refreshing, refreshError, refresh, retry } = useOverview();

  const ready = state.status === "ready" ? state : null;
  const headline = ready ? buildHeadline(ready.data, organization.name) : null;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
            {headline?.title ?? "Overview"}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-black/60">
            {headline?.sub ??
              "Guest arrivals, upcoming events and team activity at a glance."}
          </p>
        </div>

        {ready && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="inline-flex items-center gap-2 text-sm text-black/60">
              <span
                aria-hidden
                className={`h-2 w-2 rounded-full ${ready.data.live.length > 0 ? "bg-teal-500" : "bg-black/25"}`}
              />
              Updated{" "}
              {ready.updatedAt.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              className={pillOutline}
            >
              {refreshing ? (
                <Spinner />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden />
              )}
              Refresh
            </button>
          </div>
        )}
      </header>

      {state.status === "loading" && <LoadingState />}

      {state.status === "error" && (
        <StateCard
          icon={<X className="h-6 w-6" aria-hidden />}
          title="We couldn't load your dashboard"
          body={state.message}
        >
          <button type="button" onClick={retry} className={pillDark}>
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </button>
        </StateCard>
      )}

      {ready && (
        <>
          {refreshError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-red-400/60 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <span>{refreshError} Showing the last data we loaded.</span>
              <button
                type="button"
                onClick={refresh}
                className="cursor-pointer font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          )}

          {ready.data.missing.length > 0 && (
            <p
              role="status"
              className="rounded-2xl border-2 border-amber-500/60 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              Some data couldn&apos;t be loaded: {ready.data.missing.join(", ")}
              . Those numbers may be incomplete.{" "}
              <button
                type="button"
                onClick={refresh}
                className="cursor-pointer font-semibold underline underline-offset-2"
              >
                Retry
              </button>
            </p>
          )}

          <MetricsGrid data={ready.data} slug={slug} />

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_0.6fr]">
            <CheckInActivityChart daily={ready.data.daily} />
            <LiveActivityCard
              scans={ready.data.scans}
              isLive={ready.data.live.length > 0}
              slug={slug}
            />
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <UpcomingEventsCard
              events={ready.data.events}
              slug={slug}
              now={ready.updatedAt.getTime()}
            />
            <OperationsHealthCard focus={ready.data.focus} slug={slug} />
          </section>

          <DashboardActionBanner data={ready.data} slug={slug} />
        </>
      )}
    </div>
  );
}
