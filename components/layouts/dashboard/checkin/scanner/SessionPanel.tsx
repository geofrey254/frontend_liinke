import { RefreshCw } from "lucide-react";
import { OUTCOME } from "./outcome";
import { panel } from "./styles";
import type { HistoryItem, Outcome } from "./types";
import { formatTime } from "./utils";

const STATS: Outcome[] = ["accepted", "duplicate", "rejected"];

export function SessionPanel({
  history,
  onClear,
}: {
  history: HistoryItem[];
  onClear: () => void;
}) {
  return (
    <section className={`${panel} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold tracking-tight text-black">
            This session
          </h3>
          <p className="mt-1 text-sm text-black/60">
            Scans on this device since you opened the page.
          </p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-black/60 hover:text-black"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            Clear
          </button>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-3">
        {STATS.map((key) => (
          <div
            key={key}
            className="rounded-2xl border-2 border-black/15 px-3 py-2.5"
          >
            <dd className="text-2xl font-extrabold tabular-nums text-black">
              {history.filter((h) => h.outcome === key).length}
            </dd>
            <dt className="mt-0.5 text-xs text-black/60">
              {OUTCOME[key].short}
            </dt>
          </div>
        ))}
      </dl>

      {history.length === 0 ? (
        <p className="py-6 text-center text-sm text-black/50">
          Scans will be listed here.
        </p>
      ) : (
        <ul className="mt-4 max-h-72 divide-y divide-black/10 overflow-y-auto">
          {history.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-3 py-2.5 first:pt-0"
            >
              <span
                aria-hidden
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${OUTCOME[item.outcome].dot}`}
              />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-black">
                {item.guest}
              </span>
              <span className="shrink-0 text-xs text-black/55">
                {OUTCOME[item.outcome].short}, {formatTime(item.at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
