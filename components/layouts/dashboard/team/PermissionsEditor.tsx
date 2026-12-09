"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Spinner } from "../overview/UI";
import { pillOutline, pillPrimary } from "../guests/GuestPanel/styles";
import type { Permission } from "./types";

export function PermissionsEditor({
  catalog,
  initial,
  onSave,
  onCancel,
}: {
  catalog: Permission[];
  initial: string[];
  onSave: (permissions: string[]) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [selected, setSelected] = useState<string[]>(initial);
  const [saving, setSaving] = useState(false);

  const toggle = (key: string) =>
    setSelected((cur) =>
      cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key],
    );

  async function save() {
    setSaving(true);
    const ok = await onSave(selected);
    setSaving(false);
    if (ok) onCancel();
  }

  return (
    <div className="mt-4 rounded-2xl border-2 border-black bg-teal-50/60 p-4 md:p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-black/50">
        Permissions · {selected.length} of {catalog.length} granted
      </p>

      {catalog.length === 0 ? (
        <p className="mt-3 text-sm text-black/60">
          No configurable permissions are available.
        </p>
      ) : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {catalog.map((p) => {
            const on = selected.includes(p.key);
            return (
              <li key={p.key}>
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm font-medium transition ${
                    on
                      ? "border-black bg-white shadow-[3px_3px_0_0_#0d9488]"
                      : "border-black/15 bg-white/70 text-black/65 hover:border-black"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(p.key)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-600 ${
                      on
                        ? "border-black bg-teal-600 text-white"
                        : "border-black/30 bg-white"
                    }`}
                  >
                    {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  {p.label}
                </label>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={pillOutline}>
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className={pillPrimary}
        >
          {saving && <Spinner />}
          Save permissions
        </button>
      </div>
    </div>
  );
}
