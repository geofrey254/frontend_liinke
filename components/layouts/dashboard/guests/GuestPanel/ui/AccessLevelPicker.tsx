import { Check } from "lucide-react";
import type { AccessLevel } from "@/lib/guest-types";
import { levelColor, levelName } from "../utils";

export function AccessLevelPicker({
  levels,
  value,
  onChange,
}: {
  levels: AccessLevel[];
  value: string;
  onChange: (v: string) => void;
}) {
  const options = [
    { id: "", name: "No access level", code: "", color: "", muted: true },
    ...levels.map((l, i) => ({
      id: l.id == null ? "" : String(l.id),
      name: levelName(l, i),
      code: String(l.code ?? ""),
      color: levelColor(l),
      muted: false,
    })),
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Access level"
      className="grid gap-2.5 sm:grid-cols-2"
    >
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id || "none"}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              on
                ? "border-black shadow-[3px_3px_0_0_#0d9488]"
                : o.muted
                  ? "border-dashed border-black/25 hover:border-black"
                  : "border-black/15 hover:border-black"
            }`}
          >
            <span
              className="h-4 w-4 shrink-0 rounded-full border-2 border-black"
              style={o.color ? { backgroundColor: o.color } : undefined}
              aria-hidden
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-black">
                {o.name}
              </span>
              {o.code && (
                <span className="font-mono text-[11px] text-black/45">
                  {o.code}
                </span>
              )}
            </span>
            {on && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-600 text-white">
                <Check className="h-3 w-3" aria-hidden />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
