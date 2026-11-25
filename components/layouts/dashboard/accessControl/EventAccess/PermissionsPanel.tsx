import React from "react";
import { Check, Minus } from "lucide-react";

import type {
  AccessLevel,
  SecurityZone,
} from "@/lib/schemas/accesscontrol-schema";
import { PanelHeader } from "./PanelHeader";

export function PermissionsPanel({
  levels,
  zones,
  onToggle,
}: {
  levels: AccessLevel[];
  zones: SecurityZone[];
  /** Called when a cell is clicked. Omit for a read-only matrix. */
  onToggle?: (levelId: number, zoneId: number, allowed: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <PanelHeader
        title="Permissions"
        description="Choose which zones each access level can enter."
      />

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/60">
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-gray-500">
                Access level
              </th>
              {zones.map((zone) => (
                <th
                  key={zone.id}
                  className="px-5 py-3 text-center text-[11px] font-medium uppercase tracking-wider text-gray-500"
                >
                  {zone.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {levels.map((level) => (
              <tr
                key={level.id}
                className="border-b border-gray-100 last:border-0"
              >
                <td className="px-5 py-4 font-medium text-black">
                  {level.name}
                </td>
                {zones.map((zone) => {
                  const allowed = level.allowedZoneIds.includes(zone.id);
                  return (
                    <td key={zone.id} className="px-5 py-4 text-center">
                      <button
                        type="button"
                        disabled={!onToggle}
                        onClick={() => onToggle?.(level.id, zone.id, !allowed)}
                        aria-label={`${allowed ? "Revoke" : "Grant"} ${level.name} access to ${zone.name}`}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                          allowed
                            ? "bg-black text-white"
                            : "bg-gray-100 text-gray-400"
                        } ${onToggle ? "hover:opacity-80" : "cursor-default"}`}
                      >
                        {allowed ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
