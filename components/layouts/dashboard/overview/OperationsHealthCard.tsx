import Link from "next/link";
import {
  ArrowUpRight,
  CalendarX2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { FocusHealth } from "./dashboardData";
import { fmt, panel, pillOutline } from "./UI";

type Bar = { label: string; detail: string; percent: number };

const pct = (value: number, total: number) =>
  total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;

export function OperationsHealthCard({
  focus,
  slug,
}: {
  focus: FocusHealth | null;
  slug: string;
}) {
  if (!focus) {
    return (
      <section
        className={`${panel} flex flex-col items-center p-5 py-10 text-center md:p-6`}
      >
        <CalendarX2 className="h-9 w-9 text-black/25" aria-hidden />
        <h3 className="mt-3 font-semibold text-black">
          Nothing to prepare yet
        </h3>
        <p className="mt-1 max-w-xs text-sm text-black/55">
          Once you publish an event, its readiness shows up here.
        </p>
        <Link href={`/${slug}/events`} className={`${pillOutline} mt-5`}>
          Go to events
        </Link>
      </section>
    );
  }

  const { event, activePasses, activeZones } = focus;
  const eligible = event.eligible;
  const started = event.phase === "live" || event.phase === "ended";
  const bars: Bar[] = [];

  if (started && eligible !== null && event.checkedIn !== null) {
    bars.push({
      label: "Guests arrived",
      detail: `${fmt(event.checkedIn)} of ${fmt(eligible)}`,
      percent: pct(event.checkedIn, eligible),
    });
  }
  if (activePasses !== null && eligible !== null) {
    bars.push({
      label: "Passes issued",
      detail: `${fmt(activePasses)} of ${fmt(eligible)} guests`,
      percent: pct(activePasses, eligible),
    });
  }
  if (eligible !== null && event.capacity) {
    bars.push({
      label: "Capacity filled",
      detail: `${fmt(eligible)} of ${fmt(event.capacity)}`,
      percent: pct(eligible, event.capacity),
    });
  }

  const heading =
    event.phase === "live"
      ? "Running now"
      : event.phase === "upcoming"
        ? "Next up"
        : "Most recent event";

  return (
    <section className={`${panel} p-5 md:p-6`}>
      <p className="text-sm font-medium text-black/60">{heading}</p>
      <h3 className="mt-1 break-words text-xl font-extrabold tracking-tight text-black">
        {event.name}
      </h3>

      {bars.length === 0 ? (
        <p className="mt-6 text-sm text-black/55">
          There&apos;s no guest or pass data for this event yet.
        </p>
      ) : (
        <ul className="mt-6 space-y-5">
          {bars.map((bar) => (
            <li key={bar.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-black">{bar.label}</span>
                <span className="text-xs text-black/55">
                  {bar.detail}, {bar.percent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={bar.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={bar.percent}
                className="mt-2 h-3 overflow-hidden rounded-full border-2 border-black bg-white"
              >
                <div
                  className="h-full bg-teal-600"
                  style={{ width: `${bar.percent}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {activeZones !== null && (
        <p
          className={`mt-6 flex items-start gap-2.5 rounded-2xl p-3.5 text-sm ${
            activeZones > 0
              ? "bg-black/[0.04] text-black/65"
              : "bg-amber-50 text-amber-900"
          }`}
        >
          {activeZones > 0 ? (
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
              aria-hidden
            />
          ) : (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          )}
          <span>
            {activeZones > 0
              ? `${activeZones} active security ${activeZones === 1 ? "zone" : "zones"} configured.`
              : "No security zones are set up, so guests can only be checked in at the main entry."}{" "}
            <Link
              href={`/${slug}/access-control`}
              className="font-semibold text-teal-700 underline underline-offset-2"
            >
              Manage
            </Link>
          </span>
        </p>
      )}

      <Link
        href={`/${slug}/passes`}
        className="mt-6 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-teal-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
      >
        Manage passes
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}
