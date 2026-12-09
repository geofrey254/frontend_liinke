"use client";

import { useCallback, useEffect, useState } from "react";
import type { EventDayItem, EventItem, ZoneItem } from "./types";
import { asList, errorMessage, isDayOpen, toMessage } from "./utils";

async function getJson(url: string, fallback: string) {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(errorMessage(data, fallback));
  return data;
}

/** Event, day and zone selection plus the data that feeds the pickers. */
export function useScannerSetup() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsState, setEventsState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [eventsError, setEventsError] = useState("");
  const [eventsReload, setEventsReload] = useState(0);
  const [eventId, setEventId] = useState("");

  const [eventDays, setEventDays] = useState<EventDayItem[]>([]);
  const [daysLoaded, setDaysLoaded] = useState(false);
  const [eventDayId, setEventDayId] = useState("");
  const [daysError, setDaysError] = useState("");

  const [zones, setZones] = useState<ZoneItem[]>([]);
  const [zoneId, setZoneId] = useState("");
  const [zonesError, setZonesError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getJson(
          "/api/scanning/events",
          "Unable to load events.",
        );
        if (!active) return;
        const list = asList<EventItem>(data, "events");
        setEvents(list);
        // With a single event there is nothing to choose.
        if (list.length === 1) setEventId(String(list[0].id));
        setEventsState("ready");
      } catch (err) {
        if (!active) return;
        setEventsError(toMessage(err, "Unable to load events."));
        setEventsState("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [eventsReload]);

  useEffect(() => {
    if (!eventId) return;
    let active = true;
    (async () => {
      try {
        const data = await getJson(
          `/api/events/${eventId}/days`,
          "Unable to load event days.",
        );
        if (!active) return;
        const days = asList<EventDayItem>(data, "days");
        setEventDays(days);
        setDaysLoaded(true);
        setDaysError("");
        // Never fall back to a cancelled or completed day: scanning against
        // one would silently log check-ins on a day that is closed.
        const firstOpen = days.find(isDayOpen);
        setEventDayId((current) =>
          days.some((d) => String(d.id) === current && isDayOpen(d))
            ? current
            : firstOpen
              ? String(firstOpen.id)
              : "",
        );
      } catch (err) {
        if (active) setDaysError(toMessage(err, "Unable to load event days."));
      }
    })();
    return () => {
      active = false;
    };
  }, [eventId]);

  useEffect(() => {
    if (!eventId) return;
    let active = true;
    (async () => {
      try {
        const data = await getJson(
          `/api/events/${eventId}/security-zones`,
          "Unable to load security zones.",
        );
        if (!active) return;
        setZones(asList<ZoneItem>(data, "zones").filter((z) => z.is_active));
        setZonesError("");
      } catch (err) {
        if (active)
          setZonesError(toMessage(err, "Unable to load security zones."));
      }
    })();
    return () => {
      active = false;
    };
  }, [eventId]);

  const changeEvent = useCallback((next: string) => {
    setEventId(next);
    setEventDays([]);
    setDaysLoaded(false);
    setEventDayId("");
    setDaysError("");
    setZones([]);
    setZoneId("");
    setZonesError("");
  }, []);

  const retryEvents = useCallback(() => {
    setEventsState("loading");
    setEventsReload((n) => n + 1);
  }, []);

  return {
    events,
    eventsState,
    eventsError,
    retryEvents,
    eventId,
    changeEvent,
    eventDays,
    eventDayId,
    setEventDayId,
    daysError,
    noOpenDays: daysLoaded && !eventDays.some(isDayOpen),
    zones,
    zoneId,
    setZoneId,
    zonesError,
    selectedEvent: events.find((e) => String(e.id) === eventId),
    selectedZone: zones.find((z) => String(z.id) === zoneId),
  };
}

export type ScannerSetup = ReturnType<typeof useScannerSetup>;
