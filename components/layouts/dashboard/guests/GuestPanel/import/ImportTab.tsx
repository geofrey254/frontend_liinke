import type { AccessLevel } from "@/lib/guest-types";
import { useGuestImport } from "../hooks/useGuestImport";
import { Stepper } from "../ui/Stepper";
import { DoneStep } from "./DoneStep";
import { MapStep } from "./MapStep";
import { ReviewStep } from "./ReviewStep";
import { UploadStep } from "./UploadStep";

const STEPS = [
  { id: "upload", label: "Upload" },
  { id: "map", label: "Match columns" },
  { id: "review", label: "Review" },
  { id: "done", label: "Done" },
];

type Props = {
  eventId: number;
  accessLevels: AccessLevel[];
  activeLevels: AccessLevel[];
  /** Refresh event data after an import is committed. */
  onCommitted: () => Promise<void> | void;
  onViewRegistered: () => void;
};

export function ImportTab({
  eventId,
  accessLevels,
  activeLevels,
  onCommitted,
  onViewRegistered,
}: Props) {
  const imp = useGuestImport(eventId, onCommitted);

  return (
    <div className="space-y-7 px-5 py-6 sm:px-8">
      <Stepper steps={STEPS} current={imp.step} />

      {imp.step === "upload" && (
        <UploadStep importing={imp.importing} onFile={(f) => void imp.upload(f)} />
      )}

      {imp.step === "map" && (
        <MapStep
          fileName={imp.fileName}
          mapping={imp.mapping}
          onMappingChange={(column, field) =>
            imp.setMapping((c) => ({ ...c, [column]: field }))
          }
          suggested={imp.suggested}
          sampleRows={imp.sampleRows}
          activeLevels={activeLevels}
          defaultLevelId={imp.defaultLevelId}
          onDefaultLevelChange={imp.setDefaultLevelId}
          busy={imp.mappingBusy}
          onBack={imp.reset}
          onPreview={() => void imp.submitMapping()}
        />
      )}

      {imp.step === "review" && (
        <ReviewStep
          rows={imp.rows}
          accessLevels={accessLevels}
          filter={imp.rowFilter}
          onFilterChange={imp.setRowFilter}
          committing={imp.committing}
          onChangeMatches={() => imp.setStep("map")}
          onUploadAgain={imp.reset}
          onCommit={() => void imp.commit()}
        />
      )}

      {imp.step === "done" && (
        <DoneStep
          fileName={imp.fileName}
          status={imp.commitStatus}
          onViewRegistered={() => {
            imp.reset();
            onViewRegistered();
          }}
          onImportAnother={imp.reset}
        />
      )}
    </div>
  );
}
