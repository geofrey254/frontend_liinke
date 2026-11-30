"use client";

import { useState } from "react";
import { periodTotals, type DayBucket } from "./dashboardData";
import { fmt, panel } from "./UI";

type Period = 7 | 30;

/** Round a maximum up to a tidy axis value (1, 2, 5 x 10^n). */
function niceMax(value: number) {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 5, 10]) {
    if (value <= step * magnitude) return step * magnitude;
  }
  return 10 * magnitude;
}

export function CheckInActivityChart({ daily }: { daily: DayBucket[] }) {
  const [period, setPeriod] = useState<Period>(7);

  const days = daily.slice(-period);
  const { current, previous } = periodTotals(daily, period);
  const max = niceMax(Math.max(0, ...days.map((day) => day.count)));
  const ticks = [max, (max * 3) / 4, max / 2, max / 4, 0];

  const change =
    previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

  const longLabel = (date: Date) =>
    date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

  return (
    <section className={`${panel} p-5 md:p-6`}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-black">
            Check-in activity
          </h3>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-4xl font-extrabold tabular-nums tracking-[-0.05em] text-black">
              {fmt(current)}
            </p>
            {change !== null ? (
              <span
                className={`text-sm font-semibold ${change >= 0 ? "text-teal-700" : "text-red-700"}`}
              >
                {change >= 0 ? "+" : ""}
                {change}% vs previous {period} days
              </span>
            ) : current > 0 ? (
              <span className="text-sm font-semibold text-teal-700">
                First check-ins in this period
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-black/60">
            Guests checked in across your live and most recent events.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Check-in activity period"
          className="flex w-fit gap-1 rounded-full border-2 border-black bg-white p-1"
        >
          {([7, 30] as const).map((value) => {
            const active = period === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setPeriod(value)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  active
                    ? "bg-black text-white"
                    : "text-black/65 hover:bg-black/5"
                }`}
              >
                {value} days
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <div className="relative h-56">
          {/* Gridlines */}
          <div
            aria-hidden
            className="absolute inset-0 flex flex-col justify-between"
          >
            {ticks.map((tick) => (
              <div
                key={tick}
                className="flex items-center gap-3 text-xs text-black/40"
              >
                <span className="w-9 text-right tabular-nums">
                  {Number.isInteger(tick) ? fmt(tick) : ""}
                </span>
                <span className="h-px flex-1 border-t border-dashed border-black/15" />
              </div>
            ))}
          </div>

          {/* Bars */}
          <ul
            aria-label={`Check-ins per day, last ${period} days`}
            className={`absolute inset-y-0 left-12 right-0 flex items-end ${period === 7 ? "gap-3" : "gap-1"}`}
          >
            {days.map((day) => {
              const height =
                day.count > 0 ? Math.max(2, (day.count / max) * 100) : 0;
              return (
                <li
                  key={day.date.toISOString()}
                  tabIndex={0}
                  aria-label={`${longLabel(day.date)}: ${day.count} check-ins`}
                  className="group relative flex h-full flex-1 items-end justify-center rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -top-1 z-10 -translate-y-full whitespace-nowrap rounded-lg bg-black px-2.5 py-1 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    {longLabel(day.date)}: {fmt(day.count)}
                  </span>
                  <span
                    aria-hidden
                    className={`w-full rounded-t-md transition-colors ${
                      day.count > 0
                        ? "border-2 border-b-0 border-black bg-teal-600 group-hover:bg-teal-700"
                        : "bg-black/10"
                    }`}
                    style={{ height: day.count > 0 ? `${height}%` : "2px" }}
                  />
                </li>
              );
            })}
          </ul>
        </div>

        <div
          aria-hidden
          className={`ml-12 mt-2 flex text-xs font-medium text-black/50 ${period === 7 ? "gap-3" : "gap-1"}`}
        >
          {days.map((day, i) => {
            const show = period === 7 || i % 5 === 0 || i === days.length - 1;
            return (
              <span key={day.date.toISOString()} className="flex-1 text-center">
                {show
                  ? period === 7
                    ? day.date.toLocaleDateString("en-US", { weekday: "short" })
                    : day.date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                  : ""}
              </span>
            );
          })}
        </div>

        {current === 0 && (
          <p className="mt-6 text-center text-sm text-black/55">
            No check-ins in this period yet. They appear here as guests are
            scanned in.
          </p>
        )}
      </div>
    </section>
  );
}
