"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { PanelHeader } from "./PanelHeader";
import { AccessLevelCard } from "./AccessLevelCard";
import AccessLevelModal from "./modals/AccessLevelModal";
import { AccessLevel, SecurityZone } from "@/lib/schemas/accesscontrol-schema";

export default function AccessLevelsPanel({
  eventId,
  levels,
  zones,
  allowedZoneCounts,
  onChanged,
}: {
  eventId: number;
  levels: AccessLevel[];
  zones: SecurityZone[];
  /** level id -> number of zones that level may enter (comes from permissions) */
  allowedZoneCounts?: Record<number, number>;
  /** Called after a level is created or updated. Defaults to router.refresh(). */
  onChanged?: () => void;
}) {
  const router = useRouter();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingLevel, setEditingLevel] = useState<AccessLevel>();

  const isModalOpen = editingLevel !== undefined || isAddOpen;

  const closeModal = () => {
    setEditingLevel(undefined);
    setIsAddOpen(false);
  };

  const handleSaved = () => {
    closeModal();
    if (onChanged) onChanged();
    else router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader
        title="Access levels"
        description="Define the guest and team credentials used for this event."
        actionLabel="Add level"
        onAction={() => setIsAddOpen(true)}
      />

      {levels.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-4 py-14 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f8f8f8] text-black/40">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h4 className="mt-4 text-base font-semibold text-black">
            No access levels yet
          </h4>
          <p className="mt-1 max-w-sm text-sm text-black/55">
            Add levels like General, VIP or Staff, then choose which zones each
            one can enter.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {levels.map((level) => (
            <AccessLevelCard
              key={level.id}
              level={level}
              totalZones={zones.length}
              allowedZones={allowedZoneCounts?.[level.id]}
              onEdit={() => setEditingLevel(level)}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <AccessLevelModal
            eventId={eventId}
            level={editingLevel}
            onClose={closeModal}
            onSaved={handleSaved}
          />
        </div>
      )}
    </div>
  );
}
