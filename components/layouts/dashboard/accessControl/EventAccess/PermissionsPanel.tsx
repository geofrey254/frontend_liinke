"use client";

import React, { useMemo, useState } from "react";
import { Check, Lock, Minus, Plus } from "lucide-react";

import type {
  AccessLevel,
  SecurityZone,
} from "@/lib/schemas/accesscontrol-schema";
import { EmptyState, Nudge, PanelToolbar } from "./PermissionPanelKit";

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
  // Crosshair highlight: which row / column the pointer or focus is on.
  const [hover, setHover] = useState<{ r: number | null; c: number | null }>({
    r: null,
    c: null,
  });

  const allowedSets = useMemo(
    () => new Map(levels.map((l) => [l.id, new Set(l.allowedZoneIds)])),
    [levels],
  );

  const isAllowed = (levelId: number, zoneId: number) =>
    allowedSets.get(levelId)?.has(zoneId) ?? false;

  const totalCells = levels.length * zones.length;
  const grants = levels.reduce(
    (n, l) => n + zones.filter((z) => isAllowed(l.id, z.id)).length,
    0,
  );

  /** Grant every missing cell, or, if already full, revoke them all. */
  const toggleRow = (level: AccessLevel) => {
    if (!onToggle) return;
    const full = zones.every((z) => isAllowed(level.id, z.id));
    zones.forEach((z) => {
      if (isAllowed(level.id, z.id) === full) onToggle(level.id, z.id, !full);
    });
  };

  const toggleColumn = (zone: SecurityZone) => {
    if (!onToggle) return;
    const full = levels.every((l) => isAllowed(l.id, zone.id));
    levels.forEach((l) => {
      if (isAllowed(l.id, zone.id) === full) onToggle(l.id, zone.id, !full);
    });
  };

  const header = (
    <PanelToolbar
      title="Permissions"
      description="Choose which zones each access level can enter."
      stats={
        totalCells > 0
          ? [
              { label: "Levels", value: levels.length },
              { label: "Zones", value: zones.length },
              { label: "Grants", value: `${grants}/${totalCells}` },
            ]
          : undefined
      }
    />
  );

  if (levels.length === 0 || zones.length === 0) {
    const missing =
      levels.length === 0 && zones.length === 0
        ? "access levels and security zones"
        : levels.length === 0
          ? "access levels"
          : "security zones";
    return (
      <div className="flex flex-col gap-6">
        {header}
        <EmptyState
          icon={<Lock className="h-6 w-6" aria-hidden />}
          title="Nothing to connect yet"
          body={`Permissions link levels to zones. Add ${missing} first, then come back to decide who can go where.`}
        />
      </div>
    );
  }

  const cellBase =
    "inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2";

  return (
    <div className="flex flex-col gap-6">
      {header}

      {/* Legend + hint */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-black/60">
        <span className="inline-flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-md border-2 border-black bg-teal-600 text-white">
            <Check className="h-3 w-3" aria-hidden />
          </span>
          Can enter
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-5 w-5 rounded-md border-2 border-dashed border-black/25" />
          No access
        </span>
        {onToggle ? (
          <span>
            Click a cell to toggle. Use “All” to fill a row or column.
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/20 px-2.5 py-0.5 font-medium text-black/70">
            <Lock className="h-3 w-3" aria-hidden />
            Read-only
          </span>
        )}
      </div>

      <div
        className="max-h-[70vh] overflow-auto rounded-2xl border-2 border-black bg-white"
        onMouseLeave={() => setHover({ r: null, c: null })}
      >
        <table className="w-full border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky left-0 top-0 z-30 min-w-[11rem] border-b-2 border-black bg-white px-5 py-4 align-bottom text-xs font-semibold uppercase tracking-wider text-black/60"
              >
                Access level
              </th>

              {zones.map((zone, c) => {
                const count = levels.filter((l) =>
                  isAllowed(l.id, zone.id),
                ).length;
                const full = count === levels.length;
                return (
                  <th
                    key={zone.id}
                    scope="col"
                    className={`sticky top-0 z-20 min-w-[8rem] border-b-2 border-black px-3 py-4 text-center align-bottom transition-colors ${
                      hover.c === c ? "bg-teal-50" : "bg-white"
                    } ${zone.is_active ? "" : "opacity-60"}`}
                  >
                    <span
                      className="block truncate text-sm font-semibold text-black"
                      title={zone.name}
                    >
                      {zone.name}
                    </span>
                    <span className="mt-0.5 block text-xs font-normal text-black/50">
                      {count}/{levels.length} levels
                    </span>
                    {onToggle && (
                      <button
                        type="button"
                        onClick={() => toggleColumn(zone)}
                        className="mt-2 rounded-full border border-black/15 px-2.5 py-0.5 text-xs font-medium text-black/70 transition hover:border-black hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                      >
                        {full ? "Clear" : "All"}
                      </button>
                    )}
                  </th>
                );
              })}

              <th
                scope="col"
                className="sticky top-0 z-20 min-w-[9rem] border-b-2 border-black bg-white px-5 py-4 text-left align-bottom text-xs font-semibold uppercase tracking-wider text-black/60"
              >
                Coverage
              </th>
            </tr>
          </thead>

          <tbody>
            {levels.map((level, r) => {
              const count = zones.filter((z) =>
                isAllowed(level.id, z.id),
              ).length;
              const full = count === zones.length;
              const rowHot = hover.r === r;

              return (
                <tr key={level.id}>
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 border-b border-black/10 px-5 py-3 text-left font-normal transition-colors ${
                      rowHot ? "bg-teal-50" : "bg-white"
                    } ${level.is_active ? "" : "opacity-60"}`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border-2 border-black"
                        style={{ backgroundColor: level.color ?? "#0d9488" }}
                        aria-hidden
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-black">
                          {level.name}
                        </span>
                        <span className="block font-mono text-[11px] text-black/50">
                          {level.code}
                          {!level.is_active && " · inactive"}
                        </span>
                      </span>
                    </span>
                  </th>

                  {zones.map((zone, c) => {
                    const allowed = isAllowed(level.id, zone.id);
                    const colHot = hover.c === c;
                    return (
                      <td
                        key={zone.id}
                        onMouseEnter={() => setHover({ r, c })}
                        className={`border-b border-black/10 px-3 py-3 text-center transition-colors ${
                          rowHot || colHot ? "bg-teal-50" : "bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!onToggle}
                          aria-pressed={allowed}
                          onFocus={() => setHover({ r, c })}
                          onClick={() =>
                            onToggle?.(level.id, zone.id, !allowed)
                          }
                          aria-label={`${allowed ? "Revoke" : "Grant"} ${level.name} access to ${zone.name}`}
                          className={`group ${cellBase} ${
                            allowed
                              ? "border-black bg-teal-600 text-white "
                              : "border-dashed border-black/25 bg-transparent text-black/25"
                          } ${
                            onToggle
                              ? allowed
                                ? "hover:-translate-y-px hover:bg-teal-700 active:translate-y-0 active:shadow-none"
                                : "hover:border-solid hover:border-teal-600 hover:text-teal-600"
                              : "cursor-default"
                          }`}
                        >
                          {allowed ? (
                            <Check className="h-4 w-4" aria-hidden />
                          ) : onToggle ? (
                            <Plus
                              className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                              aria-hidden
                            />
                          ) : (
                            <Minus className="h-4 w-4" aria-hidden />
                          )}
                        </button>
                      </td>
                    );
                  })}

                  <td
                    className={`border-b border-black/10 px-5 py-3 transition-colors ${
                      rowHot ? "bg-teal-50" : "bg-white"
                    }`}
                    onMouseEnter={() => setHover({ r, c: null })}
                  >
                    <div className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <div
                          className="h-1.5 overflow-hidden rounded-full bg-black/10"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={zones.length}
                          aria-valuenow={count}
                          aria-label={`${level.name} zone coverage`}
                        >
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{
                              width: `${(count / zones.length) * 100}%`,
                            }}
                          />
                        </div>
                        <p className="mt-1 text-xs tabular-nums text-black/55">
                          {count}/{zones.length} zones
                        </p>
                      </div>
                      {onToggle && (
                        <button
                          type="button"
                          onClick={() => toggleRow(level)}
                          className="shrink-0 rounded-full border border-black/15 px-2.5 py-0.5 text-xs font-medium text-black/70 transition hover:border-black hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                        >
                          {full ? "Clear" : "All"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {grants === 0 && (
        <Nudge>
          No level can enter any zone yet.{" "}
          {onToggle
            ? "Start by clicking a cell, or use “All” on a row."
            : "Permissions are read-only here."}
        </Nudge>
      )}
    </div>
  );
}
