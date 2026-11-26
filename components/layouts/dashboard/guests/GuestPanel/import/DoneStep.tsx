import { Check, Users } from "lucide-react";
import { pillOutline, pillPrimary } from "../styles";

export function DoneStep({
  fileName,
  status,
  onViewRegistered,
  onImportAnother,
}: {
  fileName: string;
  status: string;
  onViewRegistered: () => void;
  onImportAnother: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-black px-6 py-14 text-center shadow-[4px_4px_0_0_#0d9488]">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-teal-600 text-white shadow-[4px_4px_0_0_#000]">
        <Check className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="mt-6 text-xl font-extrabold tracking-tight text-black">
        Import complete
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-black/60">
        {fileName} finished with status{" "}
        <strong className="capitalize text-black">
          {status.replaceAll("_", " ")}
        </strong>
        . Your registered list is up to date.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={onViewRegistered} className={pillPrimary}>
          <Users className="h-4 w-4" aria-hidden />
          View registered guests
        </button>
        <button type="button" onClick={onImportAnother} className={pillOutline}>
          Import another file
        </button>
      </div>
    </div>
  );
}
