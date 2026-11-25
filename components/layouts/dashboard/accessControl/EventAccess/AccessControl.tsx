"use client";

import { useCallback, useEffect, useState } from "react";

import { KeyRound, MapPin, Users, Loader2, AlertCircle } from "lucide-react";

import type { Event } from "@/lib/schemas/event-schema";

import {
  AccessLevelResponseSchema,
  SecurityZoneSchema,
  type AccessLevel,
  type SecurityZone,
} from "@/lib/schemas/accesscontrol-schema";

import { AccessControlHeader } from "./AccessControlHeader";
import { AccessControlStats } from "./AccessControlStats";
import { PermissionsPanel } from "./PermissionsPanel";
import { SecurityZonesPanel } from "./SecurityZonePanel";
import AccessLevelsPanel from "./AccessLevelsPanels";

// --------------------------------------------------
// Types
// --------------------------------------------------

type TabId = "levels" | "zones" | "permissions";

type AccessLevelZoneAssignment = {
  id: number;
  access_level_id: number;
  zone_id: number;
};

type Props = {
  event: Event;
  organizationSlug: string;
  levels?: AccessLevel[];
  zones?: SecurityZone[];
  events?: Event[];
  eventDenials?: number;
  onEventChange?: (slug: string) => void;
};

// --------------------------------------------------
// Tabs
// --------------------------------------------------

const TABS = [
  {
    id: "levels",
    label: "1. Access levels",
    icon: Users,
  },
  {
    id: "zones",
    label: "2. Security zones",
    icon: MapPin,
  },
  {
    id: "permissions",
    label: "3. Permissions",
    icon: KeyRound,
  },
] as const;

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function AccessControl({
  event,
  organizationSlug,
  levels = [],
  zones = [],
  events = [],
  eventDenials = 0,
  onEventChange,
}: Props) {
  // Active tab
  const [tab, setTab] = useState<TabId>("levels");

  // Loading and error states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Access levels enriched with their permitted security zones
  const [levelsState, setLevelsState] = useState<AccessLevel[]>(levels);
  const [zonesState, setZones] = useState<SecurityZone[]>(zones);

  // --------------------------------------------------
  // Load access levels and permission assignments
  // --------------------------------------------------

  const loadLevels = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch access levels and their zone assignments together.
      const [levelsResponse, assignmentsResponse] = await Promise.all([
        fetch(`/api/events/${event.id}/access-levels`),
        fetch(`/api/events/${event.id}/access-level-zones`),
      ]);

      // Parse responses.
      const [levelsData, assignmentsData] = await Promise.all([
        levelsResponse.json().catch(() => null),
        assignmentsResponse.json().catch(() => null),
      ]);

      // Check access-level response.
      if (!levelsResponse.ok) {
        throw new Error(
          levelsData?.detail ??
            levelsData?.error ??
            `Access levels request failed (${levelsResponse.status}).`,
        );
      }

      // Check permission response.
      if (!assignmentsResponse.ok) {
        throw new Error(
          assignmentsData?.detail ??
            assignmentsData?.error ??
            `Permissions request failed (${assignmentsResponse.status}).`,
        );
      }

      // Validate access levels against the backend response schema.
      const parsedLevels = AccessLevelResponseSchema.array().parse(
        Array.isArray(levelsData) ? levelsData : (levelsData?.levels ?? []),
      );

      // The backend GET endpoint should return an array.
      if (!Array.isArray(assignmentsData)) {
        throw new Error("Invalid permissions response from the server.");
      }

      const assignments = assignmentsData as AccessLevelZoneAssignment[];

      // Attach the permitted zone IDs to each access level.
      const normalizedLevels: AccessLevel[] = parsedLevels.map((level) => ({
        ...level,
        allowedZoneIds: assignments
          .filter((assignment) => assignment.access_level_id === level.id)
          .map((assignment) => assignment.zone_id),
      }));

      setLevelsState(normalizedLevels);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load access control data.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [event.id]);

  // --------------------------------------------------
  // Load zones
  // --------------------------------------------------

  const loadZones = useCallback(async () => {
    console.log("Fetching security zones for event:", event.id);

    setIsLoading(true);
    setError(null);

    try {
      const url = `/api/events/${event.id}/security-zones`;

      console.log("Request URL:", url);

      const response = await fetch(url);

      console.log("Zones response status:", response.status);

      const data = await response.json().catch(() => null);

      console.log("Raw zones response:", data);

      if (!response.ok) {
        throw new Error(
          data?.detail ??
            data?.error ??
            `Security zones request failed (${response.status}).`,
        );
      }

      const parsedZones = SecurityZoneSchema.array().parse(
        Array.isArray(data) ? data : (data?.zones ?? []),
      );

      console.log("Parsed security zones:", parsedZones);

      setZones(parsedZones);
    } catch (error) {
      console.error("Failed to retrieve security zones:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load security zones.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [event.id]);
  // --------------------------------------------------
  // Handle permission changes
  // --------------------------------------------------

  const handlePermissionToggle = useCallback(
    async (levelId: number, zoneId: number, allowed: boolean) => {
      setError(null);

      try {
        let response: Response;

        if (allowed) {
          // Permission is being granted.
          response = await fetch(`/api/events/${event.id}/access-level-zones`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              access_level_id: levelId,
              zone_id: zoneId,
            }),
          });
        } else {
          // Permission is being revoked.
          response = await fetch(
            `/api/events/${event.id}/access-level-zones/${levelId}/${zoneId}`,
            {
              method: "DELETE",
            },
          );
        }

        if (!response.ok) {
          const data = await response.json().catch(() => null);

          throw new Error(
            data?.detail ??
              data?.error ??
              `Permission update failed (${response.status}).`,
          );
        }

        // Fetch the latest permissions from the backend.
        await loadLevels();
      } catch (toggleError) {
        setError(
          toggleError instanceof Error
            ? toggleError.message
            : "Unable to update this permission.",
        );
      }
    },
    [event.id, loadLevels],
  );

  // --------------------------------------------------
  // Load data when the event changes
  // --------------------------------------------------

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLevels();
      void loadZones();
    }, 0);

    // Listen for access-control updates elsewhere in the application.
    const handleChange = () => {
      void loadLevels();
      void loadZones();
    };

    window.addEventListener("events:changed", handleChange);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("events:changed", handleChange);
    };
  }, [loadLevels, loadZones]);

  // --------------------------------------------------
  // Derived statistics
  // --------------------------------------------------

  const permissionsGranted = levelsState.reduce(
    (total, level) => total + level.allowedZoneIds.length,
    0,
  );

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <section className="flex flex-col gap-6">
      {/* Header */}
      <AccessControlHeader
        event={event}
        organizationSlug={organizationSlug}
        events={events}
        onEventChange={onEventChange}
      />

      {/* Statistics */}
      <AccessControlStats
        stats={[
          {
            label: "Access levels",
            value: levelsState.length,
          },
          {
            label: "Security zones",
            value: zonesState.length,
          },
          {
            label: "Permissions granted",
            value: permissionsGranted,
          },
          {
            label: "Event denials",
            value: eventDenials,
          },
        ]}
      />

      {/* Main access-control container */}
      <div className="rounded-2xl border border-gray-200 bg-white">
        {/* Navigation tabs */}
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

        {/* Tab content */}
        <div
          id={`panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="p-7"
        >
          {/* Loading state */}
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading access control data...
            </div>
          ) : error ? (
            /* Error state */
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />

              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void loadLevels()}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
              >
                Try again
              </button>
            </div>
          ) : (
            /* Tab panels */
            <>
              {tab === "levels" && (
                <AccessLevelsPanel
                  eventId={event.id}
                  levels={levelsState}
                  zones={zonesState}
                  onChanged={() => void loadLevels()}
                />
              )}

              {tab === "zones" && (
                <SecurityZonesPanel
                  eventId={event.id}
                  zones={zonesState}
                  levels={levelsState}
                  onChanged={() => void loadZones()}
                />
              )}

              {tab === "permissions" && (
                <PermissionsPanel
                  levels={levelsState}
                  zones={zonesState}
                  onToggle={handlePermissionToggle}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
