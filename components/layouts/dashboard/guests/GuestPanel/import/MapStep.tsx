import { ArrowLeft, ArrowRight, FileSpreadsheet, LoaderCircle } from "lucide-react";
import type { AccessLevel } from "@/lib/guest-types";
import { pillOutline, pillPrimary, selectClass } from "../styles";
import { IMPORT_FIELDS } from "../types";
import { levelName } from "../utils";

type Props = {
  fileName: string;
  mapping: Record<string, string>;
  onMappingChange: (column: string, field: string) => void;
  suggested: Record<string, string>;
  sampleRows: Record<string, unknown>[];
  activeLevels: AccessLevel[];
  defaultLevelId: string;
  onDefaultLevelChange: (id: string) => void;
  busy: boolean;
  onBack: () => void;
  onPreview: () => void;
};

export function MapStep({
  fileName,
  mapping,
  onMappingChange,
  suggested,
  sampleRows,
  activeLevels,
  defaultLevelId,
  onDefaultLevelChange,
  busy,
  onBack,
  onPreview,
}: Props) {
  const columns = Object.keys(mapping);
  const mappedValues = Object.values(mapping).filter(Boolean);
  const hasIdentity =
    mappedValues.includes("full_name") || mappedValues.includes("email");
  const mappedTwice = IMPORT_FIELDS.filter(
    (f) => mappedValues.filter((v) => v === f.value).length > 1,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-black">Match your columns</h3>
          <p className="flex items-center gap-1.5 text-sm text-black/60">
            <FileSpreadsheet className="h-4 w-4" aria-hidden />
            {fileName}
          </p>
        </div>
        <span className="rounded-full border-2 border-black px-3 py-1 text-xs font-semibold tabular-nums">
          {mappedValues.length} of {columns.length} matched
        </span>
      </div>

      <ul className="space-y-2.5">
        {columns.map((column) => {
          const value = mapping[column];
          const sample = String(sampleRows[0]?.[column] ?? "");
          return (
            <li
              key={column}
              className={`grid items-center gap-3 rounded-2xl border-2 p-3.5 sm:grid-cols-[1fr_auto_1fr] ${
                value ? "border-black" : "border-dashed border-black/25"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate font-mono text-sm font-semibold text-black">
                  {column}
                </p>
                <p className="truncate text-xs text-black/45">
                  {sample ? `e.g. ${sample}` : "No sample"}
                </p>
              </div>
              <ArrowRight className="hidden h-4 w-4 text-black/35 sm:block" aria-hidden />
              <div>
                <select
                  aria-label={`Field for column ${column}`}
                  className={selectClass}
                  value={value}
                  onChange={(e) => onMappingChange(column, e.target.value)}
                >
                  <option value="">Ignore this column</option>
                  {IMPORT_FIELDS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
                {value && suggested[column] === value && (
                  <p className="mt-1 text-xs font-medium text-teal-700">
                    Suggested match
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {!hasIdentity && (
        <div className="rounded-r-xl border-l-4 border-teal-600 bg-teal-50 px-4 py-3 text-sm text-black/75">
          Match a <strong>Full name</strong> or <strong>Email</strong> column so
          each row can be identified as a guest.
        </div>
      )}
      {mappedTwice.length > 0 && (
        <div className="rounded-r-xl border-l-4 border-black bg-black/5 px-4 py-3 text-sm text-black/75">
          More than one column is matched to{" "}
          {mappedTwice.map((f) => f.label).join(", ")}. Only one will be used.
        </div>
      )}

      <label className="block space-y-1.5 text-sm font-medium text-black">
        <span>
          Default access level{" "}
          <span className="font-normal text-black/50">
            (for rows with no access level value)
          </span>
        </span>
        <select
          className={selectClass}
          value={defaultLevelId}
          onChange={(e) => onDefaultLevelChange(e.target.value)}
        >
          <option value="">No default</option>
          {activeLevels.map((level, i) => (
            <option key={String(level.id)} value={String(level.id)}>
              {levelName(level, i)}
              {level.code ? ` (${String(level.code)})` : ""}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap justify-between gap-3 border-t-2 border-black pt-5">
        <button type="button" onClick={onBack} className={pillOutline}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Choose another file
        </button>
        <button
          type="button"
          disabled={mappedValues.length === 0 || busy}
          onClick={onPreview}
          className={pillPrimary}
        >
          {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
          Preview rows
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
