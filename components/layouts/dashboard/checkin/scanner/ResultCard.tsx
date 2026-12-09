import { ScanLine } from "lucide-react";
import { OUTCOME } from "./outcome";
import type { ScanResult } from "./types";
import { formatTime, humanize } from "./utils";

export function ResultCard({
  result,
  autoAdvance,
  onNext,
}: {
  result: ScanResult;
  autoAdvance: boolean;
  onNext: () => void;
}) {
  const style = OUTCOME[result.outcome];
  const Icon = style.Icon;
  const time = formatTime(result.scanned_at);
  const reason = humanize(result.reason);
  const showReason =
    result.outcome !== "accepted" &&
    reason !== "" &&
    !result.message.toLowerCase().includes(reason.toLowerCase());

  return (
    <div
      // Problems interrupt screen readers; approvals don't.
      role={result.outcome === "accepted" ? "status" : "alert"}
      className={`rounded-3xl border-2 border-black p-5 shadow-[6px_6px_0_0_#000] ${style.box}`}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-9 w-9 shrink-0" aria-hidden />
        <p className="text-xl font-extrabold tracking-tight">{style.title}</p>
      </div>

      {result.guest_name && (
        <p className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-tight">
          {result.guest_name}
        </p>
      )}
      {result.access_level && (
        <p className="mt-2 inline-block rounded-full border-2 border-current px-3 py-0.5 text-sm font-semibold">
          {result.access_level}
        </p>
      )}

      {result.message && (
        <p className="mt-3 text-sm font-medium leading-6 opacity-90">
          {result.message}
        </p>
      )}
      {showReason && <p className="mt-1 text-sm opacity-80">Reason: {reason}</p>}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs opacity-75">
          {time ? `Scanned at ${time}.` : ""}
          {autoAdvance ? " Ready again in a moment." : ""}
        </p>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-black bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          <ScanLine className="h-4 w-4" aria-hidden />
          Scan next
        </button>
      </div>
    </div>
  );
}
