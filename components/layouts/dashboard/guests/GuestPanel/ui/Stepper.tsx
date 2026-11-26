import { Check } from "lucide-react";

export function Stepper({
  steps,
  current,
}: {
  steps: { id: string; label: string }[];
  current: string;
}) {
  const idx = steps.findIndex((s) => s.id === current);
  return (
    <ol className="flex items-center" aria-label="Import progress">
      {steps.map((s, i) => {
        const done = i < idx || current === "done";
        const active = i === idx && current !== "done";
        return (
          <li
            key={s.id}
            aria-current={active ? "step" : undefined}
            className="flex flex-1 items-center last:flex-none"
          >
            <span className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  done
                    ? "border-black bg-teal-600 text-white"
                    : active
                      ? "border-black bg-black text-white"
                      : "border-black/25 text-black/40"
                }`}
              >
                {done ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
              </span>
              <span
                className={`hidden text-sm font-semibold sm:inline ${
                  active || done ? "text-black" : "text-black/40"
                }`}
              >
                {s.label}
              </span>
            </span>
            {i < steps.length - 1 && (
              <span
                className={`mx-3 h-0.5 flex-1 rounded-full ${
                  i < idx || current === "done" ? "bg-black" : "bg-black/15"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
