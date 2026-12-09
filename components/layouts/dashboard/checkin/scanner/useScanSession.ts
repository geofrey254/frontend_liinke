"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HistoryItem, ScanResult, ValidateStatus } from "./types";
import { buzz, errorMessage, normalizeScan, toMessage } from "./utils";

const REQUEST_TIMEOUT_MS = 15_000;
const HISTORY_LIMIT = 20;

type Selection = { eventId: string; eventDayId: string; zoneId: string };

/** Validates passes and keeps the latest result, error and session history. */
export function useScanSession(selection: Selection) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const busyRef = useRef(false);
  const historyKey = useRef(0);
  const selectionRef = useRef(selection);
  useEffect(() => {
    selectionRef.current = selection;
  }, [selection]);

  const validate = useCallback(
    async (qrPayload: string): Promise<ValidateStatus> => {
      const { eventId, eventDayId, zoneId } = selectionRef.current;
      if (!eventId) {
        setError("Select an event before scanning.");
        return "error";
      }
      if (!eventDayId) {
        setError("Select an open event day before scanning.");
        return "error";
      }
      if (busyRef.current) return "error";

      busyRef.current = true;
      setBusy(true);
      setError(null);
      setResult(null);
      try {
        const response = await fetch(`/api/events/${eventId}/scans/validate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            qr_payload: qrPayload,
            zone_id: zoneId ? Number(zoneId) : null,
            event_day_id: Number(eventDayId),
          }),
          cache: "no-store",
          // A hung request must never leave the scanner locked.
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok)
          throw new Error(errorMessage(data, "Pass validation failed."));

        // The operator changed event, day or zone while this was in flight,
        // so the answer no longer applies to what is on screen.
        const now = selectionRef.current;
        if (
          now.eventId !== eventId ||
          now.eventDayId !== eventDayId ||
          now.zoneId !== zoneId
        )
          return "error";

        const scan = normalizeScan(data);
        setResult(scan);
        buzz(scan.outcome);
        historyKey.current += 1;
        const key = historyKey.current;
        setHistory((current) =>
          [
            {
              key,
              guest: scan.guest_name || "Unknown pass",
              outcome: scan.outcome,
              at: new Date(),
            },
            ...current,
          ].slice(0, HISTORY_LIMIT),
        );
        return "result";
      } catch (err) {
        setError(toMessage(err, "Pass validation failed."));
        return "error";
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [],
  );

  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  const dismissError = useCallback(() => setError(null), []);
  const clearHistory = useCallback(() => setHistory([]), []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setHistory([]);
  }, []);

  return {
    busy,
    result,
    error,
    history,
    validate,
    setError,
    clearResult,
    dismissError,
    clearHistory,
    reset,
  };
}
