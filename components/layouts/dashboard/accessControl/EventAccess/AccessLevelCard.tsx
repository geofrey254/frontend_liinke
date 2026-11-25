import React from "react";
import { FilePenLine, ShieldCheck } from "lucide-react";
import { AccessLevel } from "@/lib/schemas/accesscontrol-schema";

/** A credential-style ticket: details on the left, zone coverage on a perforated stub. */
export function AccessLevelCard({
  level,
  totalZones,
  allowedZones,
  onEdit,
}: {
  level: AccessLevel;
  totalZones: number;
  /** Omit if permissions haven't loaded; the coverage stub is hidden. */
  allowedZones?: number;
  onEdit?: () => void;
}) {
  const hasStub = allowedZones !== undefined;
  const allowed = Math.min(allowedZones ?? 0, totalZones);
  const pct = totalZones > 0 ? (allowed / totalZones) * 100 : 0;
  const isFull = totalZones > 0 && allowed >= totalZones;

  return (
    <article
      className={`flex overflow-hidden rounded-2xl border-2 bg-white transition ${
        level.is_active
          ? "border-black hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#0d9488]"
          : "border-dashed border-black/30"
      }`}
    >
      <div className="flex min-w-0 flex-1 gap-4 p-5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-black text-white ${
            level.is_active ? "" : "opacity-50"
          }`}
          style={{ backgroundColor: level.color ?? "#0d9488" }}
        >
          <ShieldCheck className="h-5 w-5" aria-hidden />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="truncate text-base font-semibold text-black">
              {level.name}
            </h4>
            <span className="rounded-md bg-black px-1.5 py-0.5 font-mono text-[11px] font-medium text-white">
              {level.code}
            </span>
            {!level.is_active && (
              <span className="rounded-full border border-black/30 px-2 py-0.5 text-xs font-medium text-black/60">
                Inactive
              </span>
            )}
          </div>

          {level.description ? (
            <p className="mt-1 line-clamp-2 text-sm text-black/60">
              {level.description}
            </p>
          ) : (
            <p className="mt-1 text-sm italic text-black/35">No description</p>
          )}
        </div>

        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${level.name}`}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center self-start rounded-full border border-black/15 text-black/60 transition-colors hover:border-black hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <FilePenLine className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      {hasStub && (
        <div
          className="flex w-28 shrink-0 flex-col justify-center gap-2 border-l-2 border-dashed border-black/25 bg-black/[0.03] px-4 py-4 sm:w-32"
          title={`${allowed} of ${totalZones} zones allowed`}
        >
          <p
            className={`text-2xl font-semibold leading-none tabular-nums ${
              isFull
                ? "text-teal-600"
                : allowed === 0
                  ? "text-black/35"
                  : "text-black"
            }`}
          >
            {allowed}
            <span className="text-sm font-medium text-black/40">
              /{totalZones}
            </span>
          </p>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-black/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={totalZones}
            aria-valuenow={allowed}
            aria-label="Zones allowed"
          >
            <div
              className="h-full rounded-full bg-teal-600"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-black/55">
            {isFull
              ? "All zones"
              : allowed === 0
                ? "No zones yet"
                : "zones allowed"}
          </p>
        </div>
      )}
    </article>
  );
}
