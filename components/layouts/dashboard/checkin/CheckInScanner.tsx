"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";

type EventItem = { id: number; name: string; status: string };
type ZoneItem = { id: number; name: string; code: string; is_active: boolean };
type ScanResult = {
  outcome: "accepted" | "rejected" | "duplicate";
  reason?: string | null;
  message: string;
  guest_name?: string | null;
  access_level?: string | null;
  scanned_at: string;
  pass_id?: number | null;
};

type Detector = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
};
type DetectorConstructor = new (options?: { formats?: string[] }) => Detector;

declare global {
  interface Window {
    BarcodeDetector?: DetectorConstructor;
  }
}

const inputClass =
  "h-11 w-full rounded-xl border border-black/15 bg-white px-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15";

export default function CheckInScanner() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventId, setEventId] = useState("");
  const [zones, setZones] = useState<ZoneItem[]>([]);
  const [zoneId, setZoneId] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [busy, setBusy] = useState(false);
  const [payload, setPayload] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const hasScannedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    async function loadEvents() {
      setLoadingEvents(true);
      try {
        const response = await fetch("/api/scanning/events", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data?.error ?? "Unable to load events.");
        const list = Array.isArray(data) ? data : (data?.events ?? []);
        if (!cancelled) setEvents(list);
      } catch (err) {
        if (!cancelled)
          setError(
            err instanceof Error ? err.message : "Unable to load events.",
          );
      } finally {
        if (!cancelled) setLoadingEvents(false);
      }
    }
    void loadEvents();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadZones() {
      setZones([]);
      setZoneId("");
      if (!eventId) return;
      try {
        const response = await fetch(`/api/events/${eventId}/security-zones`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data?.error ?? "Unable to load security zones.");
        if (!cancelled)
          setZones(
            (Array.isArray(data) ? data : []).filter(
              (zone: ZoneItem) => zone.is_active,
            ),
          );
      } catch (err) {
        if (!cancelled)
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load security zones.",
          );
      }
    }
    void loadZones();
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  const validate = useCallback(
    async (qrPayload: string) => {
      if (!eventId) {
        setError("Select an event before scanning.");
        return;
      }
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
        const data = await response.json();
        if (!response.ok)
          throw new Error(
            typeof data?.error === "string"
              ? data.error
              : typeof data?.detail === "string"
                ? data.detail
                : "Pass validation failed.",
          );
        setResult(data as ScanResult);
        setPayload("");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Pass validation failed.",
        );
      } finally {
        setBusy(false);
      }
    },
    [eventId, zoneId],
  );

  useEffect(() => {
    if (!cameraOn) return;
    let frame = 0;
    let stopped = false;
    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw new Error(
            "Camera access requires HTTPS and a supported browser.",
          );
        if (!window.BarcodeDetector)
          throw new Error(
            "QR camera scanning is not supported by this browser. Use the manual QR payload field instead.",
          );
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        const scanFrame = async () => {
          if (stopped) return;
          const video = videoRef.current;
          if (video && video.readyState >= 2 && !hasScannedRef.current) {
            try {
              const codes = await detector.detect(video);
              const value = codes[0]?.rawValue;
              if (value) {
                hasScannedRef.current = true;
                await validate(value);
              }
            } catch {
              /* Ignore transient camera-frame decode errors. */
            }
          }
          if (!stopped) frame = requestAnimationFrame(scanFrame);
        };
        frame = requestAnimationFrame(scanFrame);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to start the camera.",
        );
        setCameraOn(false);
      }
    };
    void start();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [cameraOn, validate]);

  function nextScan() {
    hasScannedRef.current = false;
    setResult(null);
    setError(null);
  }

  const selectedEvent = events.find((event) => String(event.id) === eventId);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
          Event operations
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-black">
          Check-in scanner
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-black/60">
          Scan a guest&apos;s Liinke QR pass to validate their event
          registration and record entry.
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-black/10 bg-white p-5 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold text-black">
          Event
          <select
            className={inputClass}
            value={eventId}
            onChange={(event) => {
              setEventId(event.target.value);
              setResult(null);
              setError(null);
              hasScannedRef.current = false;
            }}
            disabled={loadingEvents}
          >
            <option value="">
              {loadingEvents ? "Loading events…" : "Select an event"}
            </option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} · {event.status}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm font-semibold text-black">
          Security zone{" "}
          <span className="font-normal text-black/45">(optional)</span>
          <select
            className={inputClass}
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
        {selectedEvent && (
          <p className="text-xs text-black/50 sm:col-span-2">
            Scanning for: <strong>{selectedEvent.name}</strong>. Selecting a
            zone enforces that guest&apos;s configured access-level permission.
          </p>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="overflow-hidden rounded-2xl border border-black/10 bg-[#111918] p-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Camera scanner</h2>
              <p className="mt-1 text-xs text-white/55">
                Use the rear camera where available.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${cameraOn ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10 text-white/60"}`}
            >
              {cameraOn ? "Camera active" : "Camera off"}
            </span>
          </div>
          <div className="relative mt-4 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-black">
            <video
              ref={videoRef}
              className={`h-full w-full object-cover ${cameraOn ? "block" : "hidden"}`}
              muted
              playsInline
            />
            {!cameraOn && (
              <div className="px-6 text-center">
                <Camera className="mx-auto h-10 w-10 text-white/35" />
                <p className="mt-3 text-sm text-white/65">
                  Camera preview appears here
                </p>
              </div>
            )}
            {cameraOn && (
              <div className="pointer-events-none absolute inset-[16%] rounded-2xl border-2 border-teal-300/90 shadow-[0_0_0_999px_rgba(0,0,0,0.18)]" />
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {!cameraOn ? (
              <button
                disabled={!eventId || busy}
                onClick={() => {
                  setError(null);
                  setCameraOn(true);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-teal-500 px-5 text-sm font-semibold text-black disabled:opacity-40"
              >
                <Camera className="h-4 w-4" /> Start camera
              </button>
            ) : (
              <button
                onClick={() => setCameraOn(false)}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white"
              >
                <CameraOff className="h-4 w-4" /> Stop camera
              </button>
            )}
            <button
              onClick={nextScan}
              disabled={!result && !error}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white disabled:opacity-35"
            >
              <RefreshCw className="h-4 w-4" /> Ready for next scan
            </button>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-5">
          <div>
            <h2 className="font-semibold text-black">Manual QR payload</h2>
            <p className="mt-1 text-xs leading-5 text-black/55">
              Paste the decoded QR content, including the{" "}
              <code>LIINKE:PASS:</code> prefix. This is a fallback for browsers
              without camera QR support.
            </p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              hasScannedRef.current = true;
              void validate(payload.trim());
            }}
            className="space-y-3"
          >
            <textarea
              value={payload}
              onChange={(event) => setPayload(event.target.value)}
              placeholder="LIINKE:PASS:…"
              rows={4}
              className="w-full resize-y rounded-xl border border-black/15 p-3 font-mono text-xs outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
            />
            <button
              type="submit"
              disabled={!eventId || !payload.trim() || busy}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-black px-5 text-sm font-semibold text-white disabled:opacity-40"
            >
              {busy ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldAlert className="h-4 w-4" />
              )}{" "}
              Validate pass
            </button>
          </form>
          {error && (
            <div
              role="alert"
              className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {result && (
            <div
              aria-live="polite"
              className={`rounded-xl border p-4 ${result.outcome === "accepted" ? "border-emerald-300 bg-emerald-50" : result.outcome === "duplicate" ? "border-amber-300 bg-amber-50" : "border-red-300 bg-red-50"}`}
            >
              <div className="flex items-center gap-2">
                {result.outcome === "accepted" ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                ) : result.outcome === "duplicate" ? (
                  <AlertCircle className="h-6 w-6 text-amber-700" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-700" />
                )}
                <strong
                  className={`text-sm ${result.outcome === "accepted" ? "text-emerald-900" : result.outcome === "duplicate" ? "text-amber-900" : "text-red-900"}`}
                >
                  {result.outcome === "accepted"
                    ? "Entry approved"
                    : result.outcome === "duplicate"
                      ? "Already checked in"
                      : "Entry rejected"}
                </strong>
              </div>
              <p className="mt-2 text-sm text-black/75">{result.message}</p>
              {result.guest_name && (
                <div className="mt-3 border-t border-black/10 pt-3">
                  <p className="font-semibold text-black">
                    {result.guest_name}
                  </p>
                  {result.access_level && (
                    <p className="mt-1 text-xs text-black/60">
                      Access: {result.access_level}
                    </p>
                  )}
                </div>
              )}
              <p className="mt-3 text-[11px] text-black/45">
                {new Date(result.scanned_at).toLocaleString()}
              </p>
            </div>
          )}
        </section>
      </div>
      <p className="text-xs leading-5 text-black/45">
        Camera scanning requires a secure HTTPS origin (or localhost) and
        browser camera permission. This first version uses the browser&apos;s
        native QR detector where supported; the manual payload field remains
        available as a fallback.
      </p>
    </div>
  );
}
