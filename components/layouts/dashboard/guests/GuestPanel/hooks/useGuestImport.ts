import { useState } from "react";
import { toast } from "sonner";
import type { ImportRow } from "@/lib/guest-types";
import { MAX_FILE_BYTES, type ImportStep, type RowFilter } from "../types";
import { message } from "../utils";

/** State machine for the spreadsheet import: upload → map → review → done. */
export function useGuestImport(
  eventId: number,
  onCommitted: () => Promise<void> | void,
) {
  const [step, setStep] = useState<ImportStep>("upload");
  const [importing, setImporting] = useState(false);
  const [fileName, setFileName] = useState("");
  const [batchId, setBatchId] = useState<number | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [suggested, setSuggested] = useState<Record<string, string>>({});
  const [sampleRows, setSampleRows] = useState<Record<string, unknown>[]>([]);
  const [defaultLevelId, setDefaultLevelId] = useState("");
  const [mappingBusy, setMappingBusy] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [commitStatus, setCommitStatus] = useState("");
  const [rowFilter, setRowFilter] = useState<RowFilter>("all");

  function reset() {
    setStep("upload");
    setBatchId(null);
    setRows([]);
    setMapping({});
    setSuggested({});
    setSampleRows([]);
    setFileName("");
    setDefaultLevelId("");
    setCommitStatus("");
    setRowFilter("all");
  }

  async function upload(file: File) {
    if (!/\.(csv|xlsx|xlsm)$/i.test(file.name)) {
      toast.error("Choose a CSV, XLSX, or XLSM file.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("That file is larger than 10 MB.");
      return;
    }
    const body = new FormData();
    body.append("file", file);
    setImporting(true);
    try {
      const response = await fetch(`/api/guest-imports?event_id=${eventId}`, {
        method: "POST",
        body,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(message(data, "Unable to upload import."));
      const suggestions: Record<string, string> = data.suggested_mappings ?? {};
      setBatchId(data.id);
      setFileName(data.original_file_name ?? file.name);
      setRows([]);
      setDefaultLevelId("");
      setSuggested(suggestions);
      setSampleRows(Array.isArray(data.sample_rows) ? data.sample_rows : []);
      setMapping(
        Object.fromEntries(
          (data.source_columns ?? Object.keys(suggestions)).map(
            (column: string) => [column, suggestions[column] ?? ""],
          ),
        ),
      );
      setStep("map");
      toast.success("File uploaded. Check the column matches.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to upload import.",
      );
    } finally {
      setImporting(false);
    }
  }

  async function submitMapping() {
    if (!batchId) return;
    const selectedMappings = Object.fromEntries(
      Object.entries(mapping).filter(([, field]) => field.trim()),
    );
    if (Object.keys(selectedMappings).length === 0) {
      toast.error("Match at least one column before previewing.");
      return;
    }
    setMappingBusy(true);
    try {
      const response = await fetch(`/api/guest-imports/${batchId}/mapping`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mappings: selectedMappings,
          default_access_level_id: defaultLevelId
            ? Number(defaultLevelId)
            : null,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(message(data, "Unable to submit mapping."));
        return;
      }
      const rowsResponse = await fetch(`/api/guest-imports/${batchId}/rows`);
      const rowsData = await rowsResponse.json().catch(() => null);
      if (!rowsResponse.ok) {
        toast.error(message(rowsData, "Unable to preview import rows."));
        return;
      }
      setRows(Array.isArray(rowsData) ? rowsData : (rowsData?.rows ?? []));
      setRowFilter("all");
      setStep("review");
    } finally {
      setMappingBusy(false);
    }
  }

  async function commit() {
    if (!batchId) return;
    setCommitting(true);
    try {
      const response = await fetch(`/api/guest-imports/${batchId}/commit`, {
        method: "POST",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(message(data, "Unable to commit import."));
        return;
      }
      setCommitStatus(String(data?.status ?? "completed"));
      setStep("done");
      await onCommitted();
    } finally {
      setCommitting(false);
    }
  }

  return {
    step,
    setStep,
    importing,
    fileName,
    rows,
    mapping,
    setMapping,
    suggested,
    sampleRows,
    defaultLevelId,
    setDefaultLevelId,
    mappingBusy,
    committing,
    commitStatus,
    rowFilter,
    setRowFilter,
    upload,
    submitMapping,
    commit,
    reset,
  };
}
