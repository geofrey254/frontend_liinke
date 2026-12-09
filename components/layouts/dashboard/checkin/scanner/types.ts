export type EventItem = { id: number; name: string; status: string };
export type EventDayItem = {
  id: number;
  day_number: number;
  title: string;
  day_date: string;
  status: string;
};
export type ZoneItem = {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
};
export type Outcome = "accepted" | "rejected" | "duplicate";

export type ScanResult = {
  outcome: Outcome;
  reason?: string | null;
  message: string;
  guest_name?: string | null;
  access_level?: string | null;
  scanned_at: string;
  pass_id?: number | null;
  event_day_id?: number | null;
  event_day?: string | null;
};

export type HistoryItem = {
  key: number;
  guest: string;
  outcome: Outcome;
  at: Date;
};

/** "result" = the server answered; "error" = nothing usable came back. */
export type ValidateStatus = "result" | "error";

export type Detector = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
};
export type DetectorConstructor = new (options?: {
  formats?: string[];
}) => Detector;

declare global {
  interface Window {
    BarcodeDetector?: DetectorConstructor;
  }
}
