"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

import type {
  AccessLevel,
  SecurityZone,
} from "@/lib/schemas/accesscontrol-schema";
import { PanelHeader } from "./PanelHeader";
import SecurityZoneModal from "./modals/SecurityZoneModal";
import { SecurityZoneCard } from "./SecurityZoneCard";

export function SecurityZonesPanel({
  eventId,
  zones,
  onChanged,
}: {
  eventId: number;
  zones: SecurityZone[];
  levels: AccessLevel[];
  onChanged?: () => void;
}) {
  const router = useRouter();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<SecurityZone>();

  const isModalOpen = editingZone !== undefined || isAddOpen;

  console.log("SecurityZonesPanel", { eventId, zones, editingZone, isAddOpen });

  const closeModal = () => {
    setEditingZone(undefined);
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
        title="Security zones"
        description="Areas of the venue that can be restricted by access level."
        actionLabel="Add zone"
        onAction={() => setIsAddOpen(true)}
      />

      {zones.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 px-4 py-14 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f8f8f8] text-black/40">
            <MapPin className="h-5 w-5" />
          </span>
          <h4 className="mt-4 text-base font-semibold text-black">
            No security zones yet
          </h4>
          <p className="mt-1 max-w-sm text-sm text-black/55">
            Add zones to restrict access to certain areas of the venue. For
            example, you might create a zone for VIP areas, backstage, or
            staff-only areas.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {zones.map((zone) => (
            <SecurityZoneCard
              key={zone.id}
              zone={zone}
              onEdit={() => setEditingZone(zone)}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <SecurityZoneModal
            eventId={eventId}
            zone={editingZone}
            onClose={closeModal}
            onSaved={handleSaved}
          />
        </div>
      )}
    </div>
  );
}
