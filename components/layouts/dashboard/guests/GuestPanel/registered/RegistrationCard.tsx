import { LoaderCircle } from "lucide-react";
import type { AccessLevel, EventRegistration, Guest } from "@/lib/guest-types";
import { pillOutline, pillPrimary, selectClass } from "../styles";
import { initials, levelName } from "../utils";

type Props = {
  registration: EventRegistration;
  guest?: Guest;
  activeLevels: AccessLevel[];
  /** Currently selected access level id ("" = none), including unsaved edits. */
  draft: string;
  dirty: boolean;
  saving: boolean;
  onDraftChange: (value: string) => void;
  onSave: () => void;
  onUndo: () => void;
};

export function RegistrationCard({
  registration,
  guest,
  activeLevels,
  draft,
  dirty,
  saving,
  onDraftChange,
  onSave,
  onUndo,
}: Props) {
  const name = guest?.full_name ?? `Guest #${registration.guest_id}`;

  return (
    <li className="rounded-2xl border-2 border-black/15 p-4 transition hover:border-black">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-black bg-black text-sm font-bold text-white">
          {initials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-black">{name}</p>
          <p className="truncate text-sm text-black/55">
            {guest?.email ?? guest?.phone ?? "No contact details"}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="rounded-full border-2 border-teal-600 px-2.5 py-0.5 text-xs font-semibold capitalize text-teal-700">
            {registration.registration_status.replaceAll("_", " ")}
          </span>
          {registration.registration_number && (
            <span className="rounded-md bg-black px-1.5 py-0.5 font-mono text-[11px] text-white">
              {registration.registration_number}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-end gap-2">
        <label className="min-w-[10rem] flex-1 text-xs font-medium text-black/60">
          Access level
          <select
            className={`${selectClass} mt-1 h-10`}
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
          >
            <option value="">No access level</option>
            {activeLevels.map((level, i) => (
              <option key={String(level.id)} value={String(level.id)}>
                {levelName(level, i)}
              </option>
            ))}
          </select>
        </label>
        {dirty && (
          <>
            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className={`${pillPrimary} h-10 px-4 py-0`}
            >
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "Save"}
            </button>
            <button
              type="button"
              onClick={onUndo}
              className={`${pillOutline} h-10 px-4 py-0`}
            >
              Undo
            </button>
          </>
        )}
      </div>
    </li>
  );
}
