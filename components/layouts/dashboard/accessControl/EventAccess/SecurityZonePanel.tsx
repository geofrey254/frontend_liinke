import React from "react";
import { MapPin } from "lucide-react";

import type {
  AccessLevel,
  SecurityZone,
} from "@/lib/schemas/accesscontrol-schema";
import { PanelHeader } from "./PanelHeader";

export function SecurityZonesPanel({
  zones,
  levels,
  onAddZone,
}: {
  zones: SecurityZone[];
  levels: AccessLevel[];
  onAddZone?: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <PanelHeader
        title="Security zones"
        description="Areas of the venue that can be restricted by access level."
        actionLabel="Add zone"
        onAction={onAddZone}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {zones.map((zone) => {
          const count = levels.filter((l) =>
            l.allowedZoneIds.includes(zone.id),
          ).length;

          return (
            <div
              key={zone.id}
              className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-white">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-black">{zone.name}</h4>
                <p className="mt-0.5 text-sm text-gray-500">
                  {zone.description}
                </p>
                <p className="mt-3 text-xs text-gray-400">
                  {count} of {levels.length} levels allowed
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
