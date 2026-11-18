import React from "react";
import { FilePenLine, ShieldCheck } from "lucide-react";
import { AccessLevel } from "@/lib/schemas/accesscontrol-schema";

export function AccessLevelCard({
  level,
  totalZones,
  allowedZones,
  onEdit,
}: {
  level: AccessLevel;
  totalZones: number;
  /** Omit if permissions haven't loaded; the zone line is hidden. */
  allowedZones?: number;
  onEdit?: () => void;
}) {
  return (
    <div
      className={`flex gap-4 rounded-2xl border border-gray-200 bg-white p-5 ${
        level.is_active ? "" : "opacity-60"
      }`}
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ backgroundColor: level.color }}
      >
        <ShieldCheck className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold text-black">{level.name}</h4>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-gray-600">
            {level.code}
          </span>
          {!level.is_active && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
              Inactive
            </span>
          )}
        </div>
        {level.description && (
          <p className="mt-0.5 text-sm text-gray-500">{level.description}</p>
        )}
        {allowedZones !== undefined && (
          <p className="mt-3 text-xs text-gray-400">
            {allowedZones} of {totalZones} zones allowed
          </p>
        )}
      </div>

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${level.name}`}
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-black/10 text-black/60 transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <FilePenLine className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
