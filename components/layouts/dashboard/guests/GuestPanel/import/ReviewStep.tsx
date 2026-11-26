import { AlertTriangle, ArrowLeft, Check, CheckCircle2, LoaderCircle } from "lucide-react";
import type { AccessLevel, ImportRow } from "@/lib/guest-types";
import { pillOutline, pillPrimary } from "../styles";
import type { RowFilter } from "../types";
import { importRowSummary } from "../utils";

type Props = {
  rows: ImportRow[];
  accessLevels: AccessLevel[];
  filter: RowFilter;
  onFilterChange: (f: RowFilter) => void;
  committing: boolean;
  onChangeMatches: () => void;
  onUploadAgain: () => void;
  onCommit: () => void;
};

export function ReviewStep({
  rows,
  accessLevels,
  filter,
  onFilterChange,
  committing,
  onChangeMatches,
  onUploadAgain,
  onCommit,
}: Props) {
  const errorRows = rows.filter((r) => r.errors);
  const warningRows = rows.filter((r) => !r.errors && r.warnings);
  const readyCount = rows.length - errorRows.length;
  const visibleRows = rows.filter((r) =>
    filter === "all" ? true : filter === "errors" ? r.errors : !r.errors,
  );

  const stats = [
    { label: "Rows", value: rows.length },
    { label: "Ready", value: readyCount },
    { label: "Need fixing", value: errorRows.length },
    ...(warningRows.length > 0
      ? [{ label: "Warnings", value: warningRows.length }]
      : []),
  ];

  const filters = [
    ["all", "All", rows.length],
    ["errors", "Need fixing", errorRows.length],
    ["ready", "Ready", readyCount],
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-black">Review before importing</h3>
        <p className="text-sm text-black/60">
          Nothing is saved until you confirm. Rows with errors need to be fixed
          in your file, or by changing the column match.
        </p>
      </div>

      <dl className="flex w-fit max-w-full divide-x-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white shadow-[4px_4px_0_0_#0d9488]">
        {stats.map((s) => (
          <div key={s.label} className="px-5 py-3">
            <dd className="text-2xl font-semibold leading-none tabular-nums">
              {s.value}
            </dd>
            <dt className="mt-1.5 text-xs text-black/60">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter rows">
        {filters.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => onFilterChange(id)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              filter === id
                ? "border-black bg-black text-white"
                : "border-black/15 text-black/70 hover:border-black hover:text-black"
            }`}
          >
            {label}
            <span
              className={`rounded-full px-1.5 text-xs tabular-nums ${
                filter === id ? "bg-white/20" : "bg-black/5"
              }`}
            >
              {count}
            </span>
          </button>
        ))}
      </div>

      <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
        {visibleRows.length === 0 ? (
          <li className="rounded-2xl border-2 border-dashed border-black/25 p-6 text-center text-sm text-black/55">
            No rows in this view.
          </li>
        ) : (
          visibleRows.map((row) => {
            const bad = Boolean(row.errors);
            return (
              <li
                key={row.id}
                className={`flex items-start gap-3 rounded-2xl border-2 p-3 ${
                  bad ? "border-black bg-black/[0.03]" : "border-black/15"
                }`}
              >
                <span className="mt-0.5 w-12 shrink-0 font-mono text-xs text-black/45">
                  Row {row.row_number}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-black">
                    {importRowSummary(row, accessLevels)}
                  </p>
                  {bad ? (
                    <p className="mt-0.5 text-sm text-red-700">{row.errors}</p>
                  ) : row.warnings ? (
                    <p className="mt-0.5 text-sm text-black/60">{row.warnings}</p>
                  ) : (
                    <p className="mt-0.5 text-xs capitalize text-black/45">
                      {row.status.replaceAll("_", " ")}
                    </p>
                  )}
                </div>
                {bad ? (
                  <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" aria-label="Needs fixing" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" aria-label="Ready" />
                )}
              </li>
            );
          })
        )}
      </ul>

      <div className="flex flex-wrap justify-between gap-3 border-t-2 border-black pt-5">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onChangeMatches} className={pillOutline}>
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Change matches
          </button>
          {errorRows.length > 0 && (
            <button type="button" onClick={onUploadAgain} className={pillOutline}>
              Upload corrected file
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={readyCount === 0 || committing}
          onClick={onCommit}
          className={pillPrimary}
        >
          {committing ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" aria-hidden />
          )}
          Import {readyCount} {readyCount === 1 ? "guest" : "guests"}
        </button>
      </div>
    </div>
  );
}
