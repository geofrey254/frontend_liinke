"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, MapPin, Users, Loader2, AlertCircle } from "lucide-react";

import type { Event } from "@/lib/schemas/event-schema";
import type {
  AccessLevel,
  SecurityZone,
} from "@/lib/schemas/accesscontrol-schema";

import { AccessControlHeader } from "./AccessControlHeader";
import { AccessControlStats } from "./AccessControlStats";
import { PermissionsPanel } from "./PermissionsPanel";
import { SecurityZonesPanel } from "./SecurityZonePanel";
import AccessLevelsPanel from "./AccessLevelsPanels";

const TABS = [
  { id: "levels", label: "1. Access levels", icon: Users },
  { id: "zones", label: "2. Security zones", icon: MapPin },
  { id: "permissions", label: "3. Permissions", icon: KeyRound },
] as const;

type TabId = (typeof TABS)[number]["id"];

type Props = {
  event: Event;
  organizationSlug: string;
  levels?: AccessLevel[];
  zones?: SecurityZone[];
  events?: Event[];
  eventDenials?: number;
  onEventChange?: (slug: string) => void;
};

export default function AccessControl({
  event,
  organizationSlug,
  levels = [],
  zones = [],
  events = [],
  eventDenials = 0,
  onEventChange,
}: Props) {
  const [tab, setTab] = useState<TabId>("levels");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [levelsState, setLevelsState] = useState<AccessLevel[]>(levels);

  // Calculate permissions from the latest access levels.
  const permissionsGranted = levelsState.reduce(
    (sum, level) => sum + level.allowedZoneIds.length,
    0,
  );

  // Fetch access levels for the selected event.
  const loadLevels = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${event.id}/access-levels`);

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail ??
            data?.error ??
            `Backend request failed (${response.status}).`,
        );
      }

      const fetchedLevels = Array.isArray(data) ? data : data?.levels;

      if (!Array.isArray(fetchedLevels)) {
        throw new Error("Invalid access levels response.");
      }

      const normalizedLevels: AccessLevel[] = fetchedLevels.map((level) => ({
        ...level,
        allowedZoneIds: Array.isArray(level.allowedZoneIds)
          ? level.allowedZoneIds
          : [],
      }));

      setLevelsState(normalizedLevels);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "An unknown error occurred.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [event.id]);

  // Load access levels whenever the selected event changes.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLevels();
    }, 0);

    const handleChange = () => {
      void loadLevels();
    };

    window.addEventListener("events:changed", handleChange);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("events:changed", handleChange);
    };
  }, [loadLevels]);

  return (
    <section className="flex flex-col gap-6">
      <AccessControlHeader
        event={event}
        organizationSlug={organizationSlug}
        events={events}
        onEventChange={onEventChange}
      />

      <AccessControlStats
        stats={[
          { label: "Access levels", value: levelsState.length },
          { label: "Security zones", value: zones.length },
          { label: "Permissions granted", value: permissionsGranted },
          { label: "Event denials", value: eventDenials },
        ]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white">
        <div
          role="tablist"
          aria-label="Access control configuration"
          className="flex gap-8 border-b border-gray-200 px-7"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;

            return (
              <button
                key={id}
                id={`tab-${id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className={`-mb-px inline-flex items-center gap-2 border-b-2 py-4 text-sm font-semibold transition-colors ${
                  active
                    ? "border-emerald-600 text-black"
                    : "border-transparent text-gray-400 hover:text-gray-700"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="p-7"
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading access levels...
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />

              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => void loadLevels()}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              {tab === "levels" && (
                <AccessLevelsPanel
                  eventId={event.id}
                  levels={levelsState}
                  zones={zones}
                />
              )}

              {tab === "zones" && (
                <SecurityZonesPanel zones={zones} levels={levelsState} />
              )}

              {tab === "permissions" && (
                <PermissionsPanel levels={levelsState} zones={zones} />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
