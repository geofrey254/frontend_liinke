import { useMemo, useState } from "react";
import { FileSpreadsheet, Search, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import type { AccessLevel, EventRegistration, Guest } from "@/lib/guest-types";
import { pillOutline, pillPrimary } from "../styles";
import type { Tab } from "../types";
import { message } from "../utils";
import { RegistrationCard } from "./RegistrationCard";

type Props = {
  eventId: number;
  registrations: EventRegistration[];
  registrationGuests: Record<number, Guest>;
  activeLevels: AccessLevel[];
  onChanged: () => Promise<void> | void;
  onNavigate: (tab: Tab) => void;
};

export function RegisteredTab({
  eventId,
  registrations,
  registrationGuests,
  activeLevels,
  onChanged,
  onNavigate,
}: Props) {
  const [query, setQuery] = useState("");
  // Only unsaved edits live here; everything else reads from `registrations`.
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter((r) => {
      const g = registrationGuests[r.guest_id];
      return [g?.full_name, g?.email, g?.phone, r.registration_number]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [registrations, registrationGuests, query]);

  const clearEdit = (id: number) =>
    setEdits((c) => {
      const next = { ...c };
      delete next[id];
      return next;
    });

  async function save(registration: EventRegistration, selected: string) {
    setUpdatingId(registration.id);
    try {
      const response = await fetch(
        `/api/events/${eventId}/guest-registrations/${registration.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            access_level_id: selected ? Number(selected) : null,
          }),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(
          message(data, "Unable to update this guest's access level."),
        );
      toast.success("Guest access level updated.");
      clearEdit(registration.id);
      await onChanged();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update access level.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (registrations.length === 0) {
    return (
      <div className="px-5 py-6 sm:px-8">
        <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-black/25 px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-teal-600 text-white shadow-[4px_4px_0_0_#000]">
            <Users className="h-6 w-6" aria-hidden />
          </span>
          <h3 className="mt-6 text-lg font-semibold text-black">
            Nobody is registered yet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-black/60">
            Add guests one at a time, or bring in a whole spreadsheet.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => onNavigate("add")} className={pillPrimary}>
              <UserPlus className="h-4 w-4" aria-hidden />
              Add a guest
            </button>
            <button type="button" onClick={() => onNavigate("import")} className={pillOutline}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden />
              Import file
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 px-5 py-6 sm:px-8">
      <label className="relative block sm:max-w-sm">
        <span className="sr-only">Search registered guests</span>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email or number"
          className="h-10 w-full rounded-full border border-black/15 bg-white pl-10 pr-4 text-sm placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
        />
      </label>

      {filtered.length === 0 && (
        <p className="py-8 text-center text-sm text-black/55">
          No registered guests match “{query.trim()}”.
        </p>
      )}

      <ul className="space-y-3">
        {filtered.map((registration) => {
          const saved =
            registration.access_level_id == null
              ? ""
              : String(registration.access_level_id);
          const draft = edits[registration.id] ?? saved;
          return (
            <RegistrationCard
              key={registration.id}
              registration={registration}
              guest={registrationGuests[registration.guest_id]}
              activeLevels={activeLevels}
              draft={draft}
              dirty={draft !== saved}
              saving={updatingId === registration.id}
              onDraftChange={(value) =>
                setEdits((c) => ({ ...c, [registration.id]: value }))
              }
              onSave={() => void save(registration, draft)}
              onUndo={() => clearEdit(registration.id)}
            />
          );
        })}
      </ul>
    </div>
  );
}
