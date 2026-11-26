"use client";

import { useEffect, useState } from "react";
import {
  FileSpreadsheet,
  LoaderCircle,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { AddGuestTab } from "./add/AddGuestTab";
import { useEventGuestData } from "./hooks/useEventGuestData";
import { ImportTab } from "./import/ImportTab";
import { RegisteredTab } from "./registered/RegisteredTab";
import type { Tab } from "./types";

type Props = { eventId: number; eventName: string; onClose: () => void };

/**
 * Guest onboarding for one event.
 *
 * - add/         register one guest (new or from the directory)
 * - import/      spreadsheet import: upload → match → review → done
 * - registered/  who is registered, and their access levels
 * - hooks/       data loading + the import state machine
 */

export default function EventGuestPanel({
  eventId,
  eventName,
  onClose,
}: Props) {
  const [tab, setTab] = useState<Tab>("add");
  const data = useEventGuestData(eventId);

  // Esc closes, and the page behind stops scrolling.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const tabs: {
    id: Tab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: "add",
      label: "Add a guest",
      icon: <UserPlus className="h-4 w-4" aria-hidden />,
    },
    {
      id: "import",
      label: "Import file",
      icon: <FileSpreadsheet className="h-4 w-4" aria-hidden />,
    },
    {
      id: "registered",
      label: "Registered",
      icon: <Users className="h-4 w-4" aria-hidden />,
      count: data.registrations.length,
    },
  ];

  const firstLoad =
    data.loading &&
    data.registrations.length === 0 &&
    data.accessLevels.length === 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Guests for ${eventName}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-0 backdrop-blur-sm sm:p-4"
    >
      <div className="flex h-full w-full max-w-4xl flex-col overflow-hidden bg-white sm:h-auto sm:max-h-[92vh] sm:rounded-3xl sm:border-2 sm:border-black sm:shadow-[6px_6px_0_0_#0d9488]">
        {/* Header */}
        <div className="border-b-2 border-black px-5 pt-5 sm:px-8 sm:pt-7">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
                Guest onboarding
              </p>
              <h2 className="mt-1.5 truncate text-2xl font-extrabold tracking-tight text-black">
                {eventName}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Guest onboarding"
            className="-mb-0.5 mt-5 flex gap-1 overflow-x-auto"
          >
            {tabs.map((t) => {
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setTab(t.id)}
                  className={`flex shrink-0 cursor-pointer items-center gap-2 border-b-4 px-4 py-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600 ${
                    on
                      ? "border-teal-600 text-black"
                      : "border-transparent text-black/50 hover:text-black"
                  }`}
                >
                  {t.icon}
                  {t.label}
                  {t.count !== undefined && (
                    <span
                      className={`rounded-full px-2 text-xs tabular-nums ${
                        on ? "bg-black text-white" : "bg-black/5"
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div role="tabpanel" className="flex-1 overflow-y-auto">
          {firstLoad ? (
            <div
              role="status"
              className="flex items-center justify-center gap-2 py-24 text-sm text-black/55"
            >
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading event data…
            </div>
          ) : tab === "add" ? (
            <AddGuestTab
              eventId={eventId}
              activeLevels={data.activeLevels}
              activeFields={data.activeFields}
              registeredGuestIds={data.registeredGuestIds}
              onRegistered={data.reload}
              onViewRegistered={() => setTab("registered")}
            />
          ) : tab === "import" ? (
            <ImportTab
              eventId={eventId}
              accessLevels={data.accessLevels}
              activeLevels={data.activeLevels}
              onCommitted={data.reload}
              onViewRegistered={() => setTab("registered")}
            />
          ) : (
            <RegisteredTab
              eventId={eventId}
              registrations={data.registrations}
              registrationGuests={data.registrationGuests}
              activeLevels={data.activeLevels}
              onChanged={data.reload}
              onNavigate={setTab}
            />
          )}
        </div>
      </div>
    </div>
  );
}
