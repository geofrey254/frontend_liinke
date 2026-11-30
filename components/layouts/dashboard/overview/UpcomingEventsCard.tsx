import Link from "next/link";
import { CalendarX2 } from "lucide-react";
import type { EventRow } from "./dashboardData";
import { fmt, formatInZone, panel, pillOutline, relativeUntil } from "./UI";

const MAX_ROWS = 5;

export function UpcomingEventsCard({
  events,
  slug,
  now,
}: {
  events: EventRow[];
  slug: string;
  now: number;
}) {
  // Live first, then what's coming next. The API already tells us phase.
  const rows = events
    .filter((event) => event.phase === "live" || event.phase === "upcoming")
    .sort((a, b) => {
      if (a.phase !== b.phase) return a.phase === "live" ? -1 : 1;
      return (a.startMs ?? Infinity) - (b.startMs ?? Infinity);
    })
    .slice(0, MAX_ROWS);

  return (
    <section className={`${panel} p-5 md:p-6`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-black">
            Coming up
          </h3>
          <p className="mt-1 text-sm text-black/60">
            Live and upcoming published events.
          </p>
        </div>
        <Link
          href={`/${slug}/events`}
          className="shrink-0 rounded-md text-sm font-semibold text-teal-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
        >
          View all
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <CalendarX2 className="h-9 w-9 text-black/25" aria-hidden />
          <p className="mt-3 font-semibold text-black">Nothing scheduled</p>
          <p className="mt-1 max-w-xs text-sm text-black/55">
            Publish an event with a start date and it will show up here.
          </p>
          <Link href={`/${slug}/events`} className={`${pillOutline} mt-5`}>
            Go to events
          </Link>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-black/10">
          {rows.map((event) => {
            const month = formatInZone(
              event.startAt,
              { month: "short" },
              event.timezone,
            );
            const day = formatInZone(
              event.startAt,
              { day: "numeric" },
              event.timezone,
            );
            const time = formatInZone(
              event.startAt,
              { hour: "numeric", minute: "2-digit" },
              event.timezone,
            );
            const live = event.phase === "live";
            const meta = [
              time,
              event.venue,
              event.eligible !== null
                ? `${fmt(event.eligible)} ${event.eligible === 1 ? "guest" : "guests"}`
                : event.capacity
                  ? `Capacity ${fmt(event.capacity)}`
                  : null,
            ].filter(Boolean);

            return (
              <li key={event.id}>
                <Link
                  href={`/${slug}/events`}
                  className="group flex items-center gap-4 py-4 transition first:pt-0 last:pb-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  <span
                    aria-hidden
                    className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-black bg-white leading-none"
                  >
                    <span className="text-[10px] font-semibold uppercase text-black/55">
                      {month ?? "TBA"}
                    </span>
                    <span className="mt-0.5 text-lg font-extrabold">
                      {day ?? ""}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-black group-hover:underline">
                      {event.name}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-black/55">
                      {meta.length ? meta.join(", ") : "Date to be set"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold ${
                      live
                        ? "border-black bg-teal-600 text-white"
                        : "border-teal-600 bg-white text-teal-700"
                    }`}
                  >
                    {live
                      ? "Live"
                      : event.startMs
                        ? relativeUntil(event.startMs, now)
                        : "Upcoming"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
