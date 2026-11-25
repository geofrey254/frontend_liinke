import React from "react";
import { FilePenLine, MapPin } from "lucide-react";
import { SecurityZone } from "@/lib/schemas/accesscontrol-schema";

/** A venue-signage style card: teal pin tile, black code plaque. */
export function SecurityZoneCard({
  zone,
  onEdit,
}: {
  zone: SecurityZone;
  onEdit?: () => void;
}) {
  return (
    <article
      className={`flex gap-4 rounded-2xl border-2 bg-white p-5 transition ${
        zone.is_active
          ? "border-black hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#0d9488]"
          : "border-dashed border-black/30"
      }`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-black text-white ${
          zone.is_active ? "bg-teal-600" : "bg-black/30"
        }`}
      >
        <MapPin className="h-5 w-5" aria-hidden />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="truncate text-base font-semibold text-black">
            {zone.name}
          </h4>
          <span className="rounded-md bg-black px-1.5 py-0.5 font-mono text-[11px] font-medium text-white">
            {zone.code}
          </span>
          {!zone.is_active && (
            <span className="rounded-full border border-black/30 px-2 py-0.5 text-xs font-medium text-black/60">
              Inactive
            </span>
          )}
        </div>

        {zone.description ? (
          <p className="mt-1 line-clamp-2 text-sm text-black/60">
            {zone.description}
          </p>
        ) : (
          <p className="mt-1 text-sm italic text-black/35">No description</p>
        )}
      </div>

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${zone.name}`}
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center self-start rounded-full border border-black/15 text-black/60 transition-colors hover:border-black hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <FilePenLine className="h-4 w-4" aria-hidden />
        </button>
      )}
    </article>
  );
}
