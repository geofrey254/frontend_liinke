import { useState } from "react";
import { LoaderCircle, UploadCloud } from "lucide-react";

const HOW_IT_WORKS = [
  "Upload a spreadsheet with one guest per row.",
  "Check which column holds names, emails and so on.",
  "Review every row before anything is saved.",
];

export function UploadStep({
  importing,
  onFile,
}: {
  importing: boolean;
  onFile: (file: File) => void;
}) {
  const [dragOver, setDragOver] = useState(false);

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) onFile(file);
        }}
        className={`flex cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition focus-within:ring-2 focus-within:ring-teal-600 focus-within:ring-offset-2 ${
          dragOver
            ? "border-teal-600 bg-teal-50"
            : "border-black/30 hover:border-black"
        } ${importing ? "pointer-events-none opacity-60" : ""}`}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-teal-600 text-white shadow-[4px_4px_0_0_#000]">
          {importing ? (
            <LoaderCircle className="h-6 w-6 animate-spin" />
          ) : (
            <UploadCloud className="h-6 w-6" aria-hidden />
          )}
        </span>
        <span className="mt-6 text-lg font-semibold text-black">
          {importing ? "Uploading…" : "Drop your guest list here"}
        </span>
        <span className="mt-1 text-sm text-black/60">
          or{" "}
          <span className="font-semibold text-teal-700 underline underline-offset-4">
            browse files
          </span>
          . CSV, XLSX or XLSM, up to 10 MB.
        </span>
        <input
          className="sr-only"
          type="file"
          accept=".csv,.xlsx,.xlsm"
          disabled={importing}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = "";
          }}
        />
      </label>

      <ol className="mt-5 grid gap-3 text-sm text-black/65 sm:grid-cols-3">
        {HOW_IT_WORKS.map((t, i) => (
          <li key={t} className="flex gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-bold text-white">
              {i + 1}
            </span>
            {t}
          </li>
        ))}
      </ol>
    </div>
  );
}
