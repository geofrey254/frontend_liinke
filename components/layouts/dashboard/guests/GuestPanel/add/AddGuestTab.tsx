import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { AccessLevel, CustomField, Guest } from "@/lib/guest-types";
import { AccessLevelPicker } from "../ui/AccessLevelPicker";
import { SectionTitle } from "../ui/SectionTitle";
import { inputClass } from "../styles";
import { initialForm, type AddMode, type GuestForm } from "../types";
import { levelName, message } from "../utils";
import { GuestSelector } from "./GuestSelector";
import { RegisterBar } from "./RegisterBar";

type Props = {
  eventId: number;
  activeLevels: AccessLevel[];
  activeFields: CustomField[];
  registeredGuestIds: Set<number>;
  /** Refresh event data after a guest is registered. */
  onRegistered: () => Promise<void> | void;
  onViewRegistered: () => void;
};

export function AddGuestTab({
  eventId,
  activeLevels,
  activeFields,
  registeredGuestIds,
  onRegistered,
  onViewRegistered,
}: Props) {
  const [mode, setMode] = useState<AddMode>("new");
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [form, setForm] = useState<GuestForm>(initialForm);
  const [accessLevelId, setAccessLevelId] = useState("");
  const [customValues, setCustomValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [lastRegistered, setLastRegistered] = useState<string | null>(null);
  // Bumping this remounts the selector so its search box clears.
  const [selectorKey, setSelectorKey] = useState(0);

  const existing = mode === "existing";
  const missingRequired = activeFields.filter(
    (f) => f.required && !String(customValues[f.field_key] ?? "").trim(),
  );
  const guestReady = existing
    ? Boolean(selectedGuest)
    : Boolean(form.full_name.trim());
  const canRegister = guestReady && missingRequired.length === 0;
  const pendingName = existing ? selectedGuest?.full_name : form.full_name.trim();
  const pendingLevel = activeLevels.find((l) => String(l.id) === accessLevelId);

  async function register() {
    if (!canRegister) return;
    setSaving(true);
    try {
      const base = {
        access_level_id: accessLevelId ? Number(accessLevelId) : null,
        custom_field_values: customValues,
        registration_status: "registered",
      };
      const payload = existing
        ? { guest_id: selectedGuest?.id, ...base }
        : { ...form, event_id: eventId, ...base };
      const response = await fetch(
        existing
          ? `/api/events/${eventId}/guest-registrations/existing`
          : `/api/events/${eventId}/guest-registrations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(message(data, "Unable to register guest."));
      toast.success("Guest registered for the event.");
      setLastRegistered(pendingName || "Guest");
      setSelectedGuest(null);
      setForm(initialForm);
      setCustomValues({});
      setSelectorKey((k) => k + 1);
      await onRegistered();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to register guest.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 space-y-9 px-5 py-6 sm:px-8">
        {lastRegistered && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-black bg-teal-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-black">
              <CheckCircle2 className="h-5 w-5 text-teal-600" aria-hidden />
              {lastRegistered} is registered. Add another below.
            </p>
            <button
              type="button"
              onClick={() => {
                setLastRegistered(null);
                onViewRegistered();
              }}
              className="text-sm font-semibold text-teal-700 underline underline-offset-4 hover:text-black"
            >
              View registered guests
            </button>
          </div>
        )}

        <section>
          <SectionTitle n={1} title="Who is the guest?" />
          <GuestSelector
            key={selectorKey}
            mode={mode}
            onModeChange={(m) => {
              setMode(m);
              setSelectedGuest(null);
            }}
            form={form}
            onFormChange={(key, value) =>
              setForm((c) => ({ ...c, [key]: value }))
            }
            selectedGuest={selectedGuest}
            onSelectGuest={setSelectedGuest}
            registeredGuestIds={registeredGuestIds}
            onAddAsNew={(name) => {
              setMode("new");
              setForm((c) => ({ ...c, full_name: name }));
            }}
          />
        </section>

        <section>
          <SectionTitle
            n={2}
            title="What can they access?"
            hint="Pick the access level printed on their credential."
          />
          {activeLevels.length === 0 ? (
            <p className="rounded-2xl border-2 border-dashed border-black/25 p-4 text-sm text-black/60">
              No access levels are set up for this event yet, so the guest will
              be registered without one. You can add levels in Access Control.
            </p>
          ) : (
            <AccessLevelPicker
              levels={activeLevels}
              value={accessLevelId}
              onChange={setAccessLevelId}
            />
          )}
        </section>

        {activeFields.length > 0 && (
          <section>
            <SectionTitle
              n={3}
              title="Extra details"
              hint="Collected for this event only."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {activeFields.map((field) => (
                <label
                  key={field.id}
                  className="space-y-1.5 text-sm font-medium text-black"
                >
                  <span>
                    {field.label}
                    {field.required && <span className="text-teal-700"> *</span>}
                  </span>
                  <input
                    className={inputClass}
                    value={String(customValues[field.field_key] ?? "")}
                    onChange={(e) =>
                      setCustomValues((c) => ({
                        ...c,
                        [field.field_key]: e.target.value,
                      }))
                    }
                  />
                </label>
              ))}
            </div>
          </section>
        )}
      </div>

      <RegisterBar
        mode={mode}
        guestReady={guestReady}
        guestName={pendingName}
        levelName={pendingLevel ? levelName(pendingLevel) : undefined}
        missingFields={missingRequired.map((f) => f.label)}
        canRegister={canRegister}
        saving={saving}
        onRegister={() => void register()}
      />
    </div>
  );
}
