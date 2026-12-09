import type { EventDayItem, Outcome, ScanResult } from "./types";

export function errorMessage(data: unknown, fallback: string) {
  if (typeof data !== "object" || data === null) return fallback;
  const record = data as Record<string, unknown>;
  if (typeof record.error === "string") return record.error;
  if (typeof record.detail === "string") return record.detail;
  return fallback;
}

export function toMessage(error: unknown, fallback: string) {
  if (error instanceof DOMException && error.name === "TimeoutError")
    return "The request timed out. Check your connection and try again.";
  if (error instanceof TypeError)
    return "Couldn't reach the server. Check your connection and try again.";
  return error instanceof Error ? error.message : fallback;
}

export function asList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (typeof data === "object" && data !== null && key in data) {
    const inner = (data as Record<string, unknown>)[key];
    if (Array.isArray(inner)) return inner as T[];
  }
  return [];
}

export function cameraErrorMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError")
    return "Camera permission was denied. Allow camera access in your browser settings, then try again.";
  if (name === "NotFoundError") return "No camera was found on this device.";
  if (name === "NotReadableError")
    return "The camera is being used by another app. Close it and try again.";
  return toMessage(error, "Unable to start the camera.");
}

export function humanize(value?: string | null) {
  if (!value) return "";
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatTime(value?: string | Date | null) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/** Accepts "2026-12-09" or a full ISO timestamp. */
export function formatDayDate(value: string) {
  const date = new Date(value.length <= 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const isDayOpen = (day: EventDayItem) =>
  day.status !== "cancelled" && day.status !== "completed";

export function buzz(outcome: Outcome) {
  if (typeof navigator === "undefined" || !navigator.vibrate) return;
  navigator.vibrate(outcome === "accepted" ? 60 : [120, 60, 120]);
}

/**
 * The server response is untrusted at runtime. Anything that isn't clearly
 * "accepted" or "duplicate" fails closed as a rejection, and a missing
 * message can never crash the result card.
 */
export function normalizeScan(data: unknown): ScanResult {
  const raw = (typeof data === "object" && data !== null ? data : {}) as Partial<ScanResult>;
  const outcome: Outcome =
    raw.outcome === "accepted" || raw.outcome === "duplicate"
      ? raw.outcome
      : "rejected";
  return {
    ...raw,
    outcome,
    message: typeof raw.message === "string" ? raw.message : "",
    scanned_at:
      typeof raw.scanned_at === "string"
        ? raw.scanned_at
        : new Date().toISOString(),
  };
}
