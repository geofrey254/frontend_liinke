import { formatDayDate, humanize, isDayOpen } from "./utils";
import { panel, selectClass } from "./styles";
import type { ScannerSetup } from "./useScannerSetup";

export function SetupPanel({
  setup,
  onChangeEvent,
}: {
  setup: ScannerSetup;
  onChangeEvent: (id: string) => void;
}) {
  const s = setup;
  return (
    <section className={`${panel} grid gap-4 p-4 sm:grid-cols-2 md:p-5`}>
      <label className="block">
        <span className="text-sm font-semibold text-black">Event</span>
        <select
          className={`${selectClass} mt-2`}
          value={s.eventId}
          onChange={(e) => onChangeEvent(e.target.value)}
          disabled={s.eventsState !== "ready"}
        >
          <option value="">
            {s.eventsState === "loading"
              ? "Loading events…"
              : s.events.length === 0
                ? "No events available"
                : "Select an event"}
          </option>
          {s.events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.name} ({humanize(event.status)})
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-black">Event day</span>
        <select
          className={`${selectClass} mt-2`}
          value={s.eventDayId}
          onChange={(e) => s.setEventDayId(e.target.value)}
          disabled={!s.eventId || s.eventDays.length === 0}
        >
          <option value="">Select event day</option>
          {s.eventDays.map((day) => (
            <option key={day.id} value={day.id} disabled={!isDayOpen(day)}>
              {day.title} · {formatDayDate(day.day_date)}
              {day.status === "cancelled"
                ? " (cancelled)"
                : day.status === "completed"
                  ? " (completed)"
                  : ""}
            </option>
          ))}
        </select>
        {s.daysError && (
          <span className="mt-1 block text-xs text-red-700">{s.daysError}</span>
        )}
        {s.noOpenDays && !s.daysError && (
          <span className="mt-1 block text-xs text-amber-800">
            This event has no open days, so scanning is unavailable.
          </span>
        )}
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-black">
          Security zone{" "}
          <span className="font-normal text-black/50">(optional)</span>
        </span>
        <select
          className={`${selectClass} mt-2`}
          value={s.zoneId}
          onChange={(e) => s.setZoneId(e.target.value)}
          disabled={!s.eventId}
        >
          <option value="">General event check-in</option>
          {s.zones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.name}
            </option>
          ))}
        </select>
      </label>

      {s.eventsState === "error" && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-red-400/60 bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2"
        >
          <span>{s.eventsError}</span>
          <button
            type="button"
            className="cursor-pointer font-semibold underline underline-offset-2"
            onClick={s.retryEvents}
          >
            Try again
          </button>
        </div>
      )}

      {s.zonesError && (
        <p className="text-sm text-amber-800 sm:col-span-2">
          {s.zonesError} You can still run general check-in.
        </p>
      )}

      {s.selectedEvent && !s.zonesError && (
        <p className="text-xs leading-5 text-black/55 sm:col-span-2">
          {s.selectedZone
            ? `Checking guests into ${s.selectedZone.name}. Each guest's access level decides whether they can enter.`
            : `Checking guests into ${s.selectedEvent.name}. Pick a zone to enforce access levels.`}
        </p>
      )}
    </section>
  );
}
