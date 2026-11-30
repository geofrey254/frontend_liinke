"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Keyboard,
  LoaderCircle,
  RefreshCw,
  ScanLine,
  X,
  XCircle,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type EventItem = { id: number; name: string; status: string };
type ZoneItem = { id: number; name: string; code: string; is_active: boolean };
type Outcome = "accepted" | "rejected" | "duplicate";

type ScanResult = {
  outcome: Outcome;
  reason?: string | null;
  message: string;
  guest_name?: string | null;
  access_level?: string | null;
  scanned_at: string;
  pass_id?: number | null;
};

type HistoryItem = { key: number; guest: string; outcome: Outcome; at: Date };

type Detector = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
};
type DetectorConstructor = new (options?: { formats?: string[] }) => Detector;

declare global {
  interface Window {
    BarcodeDetector?: DetectorConstructor;
  }
}

const AUTO_ADVANCE_MS = 3500;
const ERROR_UNLOCK_MS = 2500;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function errorMessage(data: unknown, fallback: string) {
  if (typeof data !== "object" || data === null) return fallback;
  const record = data as Record<string, unknown>;
  if (typeof record.error === "string") return record.error;
  if (typeof record.detail === "string") return record.detail;
  return fallback;
}

function toMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function asList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (typeof data === "object" && data !== null && key in data) {
    const inner = (data as Record<string, unknown>)[key];
    if (Array.isArray(inner)) return inner as T[];
  }
  return [];
}

function cameraErrorMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError")
    return "Camera permission was denied. Allow camera access in your browser settings, then try again.";
  if (name === "NotFoundError") return "No camera was found on this device.";
  if (name === "NotReadableError")
    return "The camera is being used by another app. Close it and try again.";
  return toMessage(error, "Unable to start the camera.");
}

function humanize(value?: string | null) {
  if (!value) return "";
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatTime(value?: string | Date | null) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function buzz(outcome: Outcome) {
  if (typeof navigator === "undefined" || !navigator.vibrate) return;
  navigator.vibrate(outcome === "accepted" ? 60 : [120, 60, 120]);
}

const subscribeNothing = () => () => {};
const supportsDetector = () => Boolean(window.BarcodeDetector);
const noDetectorOnServer = () => false;

/* ------------------------------------------------------------------ */
/* Styles + small pieces                                               */
/* ------------------------------------------------------------------ */

const pillPrimary =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";
const pillDark =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const pillOutline =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-black px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const selectClass =
  "h-11 w-full cursor-pointer rounded-full border-2 border-black bg-white px-4 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-50";
const panel = "rounded-3xl border-2 border-black bg-white";

const OUTCOME = {
  accepted: {
    title: "Entry approved",
    short: "Approved",
    box: "bg-teal-600 text-white",
    ring: "ring-teal-400",
    dot: "bg-teal-500",
    Icon: CheckCircle2,
  },
  duplicate: {
    title: "Already checked in",
    short: "Duplicate",
    box: "bg-amber-400 text-black",
    ring: "ring-amber-400",
    dot: "bg-amber-400",
    Icon: AlertCircle,
  },
  rejected: {
    title: "Entry rejected",
    short: "Rejected",
    box: "bg-red-600 text-white",
    ring: "ring-red-500",
    dot: "bg-red-500",
    Icon: XCircle,
  },
} as const;

function ResultCard({
  result,
  autoAdvance,
  onNext,
}: {
  result: ScanResult;
  autoAdvance: boolean;
  onNext: () => void;
}) {
  const style = OUTCOME[result.outcome] ?? OUTCOME.rejected;
  const Icon = style.Icon;
  const time = formatTime(result.scanned_at);
  const showReason =
    result.outcome !== "accepted" &&
    result.reason &&
    !result.message
      .toLowerCase()
      .includes(humanize(result.reason).toLowerCase());

  return (
    <div
      role="status"
      aria-live={result.outcome === "accepted" ? "polite" : "assertive"}
      className={`rounded-3xl border-2 border-black p-5 shadow-[6px_6px_0_0_#000] ${style.box}`}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-9 w-9 shrink-0" aria-hidden />
        <p className="text-xl font-extrabold tracking-tight">{style.title}</p>
      </div>

      {result.guest_name && (
        <p className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-tight">
          {result.guest_name}
        </p>
      )}
      {result.access_level && (
        <p className="mt-2 inline-block rounded-full border-2 border-current px-3 py-0.5 text-sm font-semibold">
          {result.access_level}
        </p>
      )}

      <p className="mt-3 text-sm font-medium leading-6 opacity-90">
        {result.message}
      </p>
      {showReason && (
        <p className="mt-1 text-sm opacity-80">
          Reason: {humanize(result.reason)}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs opacity-75">
          {time ? `Scanned at ${time}.` : ""}
          {autoAdvance ? " Ready again in a moment." : ""}
        </p>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-black bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          <ScanLine className="h-4 w-4" aria-hidden />
          Scan next
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function CheckInScanner() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsState, setEventsState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [eventsError, setEventsError] = useState("");
  const [eventsReload, setEventsReload] = useState(0);
  const [eventId, setEventId] = useState("");

  const [zones, setZones] = useState<ZoneItem[]>([]);
  const [zoneId, setZoneId] = useState("");
  const [zonesError, setZonesError] = useState("");

  const [cameraOn, setCameraOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [payload, setPayload] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const canDetect = useSyncExternalStore(
    subscribeNothing,
    supportsDetector,
    noDetectorOnServer,
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const lockedRef = useRef(false); // true while a camera scan is being handled
  const busyRef = useRef(false);
  const eventIdRef = useRef("");
  const historyKey = useRef(0);

  useEffect(() => {
    eventIdRef.current = eventId;
  }, [eventId]);

  const selectedEvent = events.find((event) => String(event.id) === eventId);
  const selectedZone = zones.find((zone) => String(zone.id) === zoneId);

  /* ---------------------------- Loading ---------------------------- */

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fetch("/api/scanning/events", {
          cache: "no-store",
        });
        const data = await response.json().catch(() => null);
        if (!response.ok)
          throw new Error(errorMessage(data, "Unable to load events."));
        if (!active) return;
        const list = asList<EventItem>(data, "events");
        setEvents(list);
        // With a single event there is nothing to choose.
        if (list.length === 1) setEventId(String(list[0].id));
        setEventsState("ready");
      } catch (err) {
        if (!active) return;
        setEventsError(toMessage(err, "Unable to load events."));
        setEventsState("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [eventsReload]);

  useEffect(() => {
    if (!eventId) return;
    let active = true;
    (async () => {
      try {
        const response = await fetch(`/api/events/${eventId}/security-zones`, {
          cache: "no-store",
        });
        const data = await response.json().catch(() => null);
        if (!response.ok)
          throw new Error(errorMessage(data, "Unable to load security zones."));
        if (!active) return;
        setZones(asList<ZoneItem>(data, "zones").filter((z) => z.is_active));
        setZonesError("");
      } catch (err) {
        if (!active) return;
        setZonesError(toMessage(err, "Unable to load security zones."));
      }
    })();
    return () => {
      active = false;
    };
  }, [eventId]);

  /* ---------------------------- Scanning --------------------------- */

  /** Returns "result" when the server answered, "error" otherwise. */
  const validate = useCallback(
    async (qrPayload: string): Promise<"result" | "error"> => {
      if (!eventId) {
        setError("Select an event before scanning.");
        return "error";
      }
      if (busyRef.current) return "error";
      const requestedFor = eventId;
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
          }),
          cache: "no-store",
        });
        const data = await response.json().catch(() => null);
        if (!response.ok)
          throw new Error(errorMessage(data, "Pass validation failed."));
        // The operator switched events while this was in flight.
        if (eventIdRef.current !== requestedFor) return "error";
        const scan = data as ScanResult;
        setResult(scan);
        setPayload("");
        buzz(scan.outcome);
        historyKey.current += 1;
        setHistory((current) =>
          [
            {
              key: historyKey.current,
              guest: scan.guest_name || "Unknown pass",
              outcome: scan.outcome,
              at: new Date(),
            },
            ...current,
          ].slice(0, 20),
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
    [eventId, zoneId],
  );

  // The camera loop reads the latest validate() through a ref so that
  // changing the zone doesn't tear down and restart the camera stream.
  const validateRef = useRef(validate);
  useEffect(() => {
    validateRef.current = validate;
  }, [validate]);

  useEffect(() => {
    if (!cameraOn) return;
    let frame = 0;
    let stopped = false;
    let stream: MediaStream | null = null;
    const video = videoRef.current;
    let unlockTimer: ReturnType<typeof setTimeout> | undefined;

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw new Error(
            "Camera access needs a secure (HTTPS) connection and a supported browser.",
          );
        if (!window.BarcodeDetector)
          throw new Error(
            "This browser can't read QR codes with the camera. Use the manual entry instead.",
          );
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });

        const scanFrame = async () => {
          if (stopped) return;
          if (video && video.readyState >= 2 && !lockedRef.current) {
            try {
              const codes = await detector.detect(video);
              const value = codes[0]?.rawValue;
              if (value && !lockedRef.current && !stopped) {
                lockedRef.current = true;
                const outcome = await validateRef.current(value);
                // A network error shouldn't leave the scanner stuck.
                if (outcome === "error" && !stopped)
                  unlockTimer = setTimeout(() => {
                    lockedRef.current = false;
                  }, ERROR_UNLOCK_MS);
              }
            } catch {
              /* Ignore transient frame decode errors. */
            }
          }
          if (!stopped) frame = requestAnimationFrame(scanFrame);
        };
        frame = requestAnimationFrame(scanFrame);
      } catch (err) {
        if (stopped) return;
        setError(cameraErrorMessage(err));
        setCameraOn(false);
      }
    })();

    return () => {
      stopped = true;
      clearTimeout(unlockTimer);
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      if (video) video.srcObject = null;
      lockedRef.current = false;
    };
  }, [cameraOn]);

  const nextScan = useCallback(() => {
    lockedRef.current = false;
    setResult(null);
    setError(null);
  }, []);

  // Accepted scans clear themselves so the queue keeps moving. Anything
  // that needs a human decision stays until the operator taps "Scan next".
  useEffect(() => {
    if (!cameraOn || result?.outcome !== "accepted") return;
    const timer = setTimeout(nextScan, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [cameraOn, result, nextScan]);

  function changeEvent(next: string) {
    setEventId(next);
    setZones([]);
    setZoneId("");
    setZonesError("");
    setResult(null);
    setError(null);
    setHistory([]);
    lockedRef.current = false;
  }

  /* ----------------------------- Render ----------------------------- */

  const counts = {
    accepted: history.filter((item) => item.outcome === "accepted").length,
    duplicate: history.filter((item) => item.outcome === "duplicate").length,
    rejected: history.filter((item) => item.outcome === "rejected").length,
  };

  const manualVisible = manualOpen || !canDetect;
  const frameRing = result
    ? `ring-4 ${OUTCOME[result.outcome]?.ring ?? ""}`
    : "";

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <header>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
          Scan passes
        </h2>
        <p className="mt-2 max-w-xl text-sm text-black/60">
          Point the camera at a guest&apos;s QR pass to check them in. The
          result appears instantly.
        </p>
      </header>

      {/* Setup */}
      <section className={`${panel} grid gap-4 p-4 sm:grid-cols-2 md:p-5`}>
        <label className="block">
          <span className="text-sm font-semibold text-black">Event</span>
          <select
            className={`${selectClass} mt-2`}
            value={eventId}
            onChange={(event) => changeEvent(event.target.value)}
            disabled={eventsState !== "ready"}
          >
            <option value="">
              {eventsState === "loading"
                ? "Loading events…"
                : "Select an event"}
            </option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} ({humanize(event.status)})
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-black">
            Security zone{" "}
            <span className="font-normal text-black/50">(optional)</span>
          </span>
          <select
            className={`${selectClass} mt-2`}
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
            disabled={!eventId}
          >
            <option value="">General event check-in</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
        </label>

        {eventsState === "error" && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-red-400/60 bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2"
          >
            <span>{eventsError}</span>
            <button
              type="button"
              className="cursor-pointer font-semibold underline underline-offset-2"
              onClick={() => {
                setEventsState("loading");
                setEventsReload((n) => n + 1);
              }}
            >
              Try again
            </button>
          </div>
        )}

        {zonesError && (
          <p className="text-sm text-amber-800 sm:col-span-2">
            {zonesError} You can still run general check-in.
          </p>
        )}

        {selectedEvent && !zonesError && (
          <p className="text-xs leading-5 text-black/55 sm:col-span-2">
            {selectedZone
              ? `Checking guests into ${selectedZone.name}. Each guest's access level decides whether they can enter.`
              : `Checking guests into ${selectedEvent.name}. Pick a zone to enforce access levels.`}
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        {/* Camera + result */}
        <div className="flex flex-col gap-4">
          <section
            className={`${panel} overflow-hidden bg-black p-4 text-white shadow-[6px_6px_0_0_#0d9488]`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold tracking-tight">Camera</h3>
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                  cameraOn
                    ? "border-teal-400/50 bg-teal-400/15 text-teal-300"
                    : "border-white/20 text-white/65"
                }`}
              >
                <span
                  aria-hidden
                  className={`h-2 w-2 rounded-full ${cameraOn ? "bg-teal-400" : "bg-white/40"}`}
                />
                {cameraOn ? "Scanning" : "Off"}
              </span>
            </div>

            <div
              className={`relative mt-4 flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#0b0b0b] transition-shadow sm:aspect-[4/3] ${frameRing}`}
            >
              <video
                ref={videoRef}
                className={`h-full w-full object-cover ${cameraOn ? "block" : "hidden"}`}
                muted
                playsInline
                aria-label="Camera preview"
              />
              {!cameraOn && (
                <div className="px-6 text-center">
                  <Camera
                    className="mx-auto h-10 w-10 text-white/35"
                    aria-hidden
                  />
                  <p className="mt-3 text-sm text-white/65">
                    {eventId
                      ? "Start the camera to begin scanning."
                      : "Select an event to enable the camera."}
                  </p>
                </div>
              )}
              {cameraOn && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-[14%] rounded-3xl border-2 border-dashed border-white/80"
                />
              )}
              {busy && (
                <div
                  role="status"
                  className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 text-sm font-semibold"
                >
                  <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
                  Checking pass…
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {!cameraOn ? (
                <button
                  type="button"
                  disabled={!eventId || busy || !canDetect}
                  onClick={() => {
                    setError(null);
                    setCameraOn(true);
                  }}
                  className={`${pillPrimary} flex-1 sm:flex-none`}
                >
                  <Camera className="h-4 w-4" aria-hidden />
                  Start camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCameraOn(false)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-white px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 sm:flex-none"
                >
                  <CameraOff className="h-4 w-4" aria-hidden />
                  Stop camera
                </button>
              )}
            </div>

            {!canDetect && (
              <p className="mt-3 text-xs leading-5 text-white/65">
                This browser can&apos;t read QR codes with the camera. Use
                manual entry, or open this page in Chrome on Android.
              </p>
            )}
          </section>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border-2 border-amber-500 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span className="min-w-0 flex-1">{error}</span>
              <button
                type="button"
                onClick={nextScan}
                aria-label="Dismiss message"
                className="cursor-pointer rounded-full p-1 hover:bg-amber-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {result && (
            <ResultCard
              result={result}
              autoAdvance={cameraOn && result.outcome === "accepted"}
              onNext={nextScan}
            />
          )}
        </div>

        {/* Manual entry + session */}
        <div className="flex flex-col gap-6">
          <section className={`${panel} p-5`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight text-black">
                  Enter a code manually
                </h3>
                <p className="mt-1 text-sm text-black/60">
                  For a pass the camera can&apos;t read.
                </p>
              </div>
              {canDetect && (
                <button
                  type="button"
                  onClick={() => setManualOpen((open) => !open)}
                  aria-expanded={manualVisible}
                  aria-controls="manual-entry"
                  className={`${pillOutline} !px-4 !py-1.5`}
                >
                  <Keyboard className="h-4 w-4" aria-hidden />
                  {manualVisible ? "Hide" : "Show"}
                </button>
              )}
            </div>

            {manualVisible && (
              <form
                id="manual-entry"
                onSubmit={(event) => {
                  event.preventDefault();
                  void validate(payload.trim());
                }}
                className="mt-4 flex flex-col gap-3"
              >
                <label className="block">
                  <span className="text-sm font-semibold text-black">
                    QR content
                  </span>
                  <textarea
                    value={payload}
                    onChange={(event) => setPayload(event.target.value)}
                    placeholder="LIINKE:PASS:…"
                    rows={3}
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className="mt-2 w-full resize-y rounded-2xl border border-black/20 bg-white p-3 font-mono text-xs text-black placeholder:text-black/35 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                  />
                  <span className="mt-1.5 block text-xs text-black/55">
                    Paste the full text, including the LIINKE:PASS: prefix.
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={!eventId || !payload.trim() || busy}
                  className={pillDark}
                >
                  {busy ? (
                    <LoaderCircle
                      className="h-4 w-4 animate-spin"
                      aria-hidden
                    />
                  ) : (
                    <ScanLine className="h-4 w-4" aria-hidden />
                  )}
                  Validate pass
                </button>
              </form>
            )}
          </section>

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
                  onClick={() => setHistory([])}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-black/60 hover:text-black"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                  Clear
                </button>
              )}
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-3">
              {(
                [
                  ["accepted", "Approved"],
                  ["duplicate", "Duplicate"],
                  ["rejected", "Rejected"],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="rounded-2xl border-2 border-black/15 px-3 py-2.5"
                >
                  <dd className="text-2xl font-extrabold tabular-nums text-black">
                    {counts[key]}
                  </dd>
                  <dt className="mt-0.5 text-xs text-black/60">{label}</dt>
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
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${OUTCOME[item.outcome]?.dot ?? "bg-red-500"}`}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-black">
                      {item.guest}
                    </span>
                    <span className="shrink-0 text-xs text-black/55">
                      {OUTCOME[item.outcome]?.short ?? "Rejected"},{" "}
                      {formatTime(item.at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <p className="text-xs leading-5 text-black/50">
        Camera scanning needs a secure (HTTPS) connection and camera permission.
      </p>
    </div>
  );
}
