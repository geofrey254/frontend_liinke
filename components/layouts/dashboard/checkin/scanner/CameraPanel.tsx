import { Camera, CameraOff, LoaderCircle } from "lucide-react";
import { OUTCOME } from "./outcome";
import { panel, pillPrimary } from "./styles";
import type { Outcome } from "./types";

export function CameraPanel({
  videoRef,
  cameraOn,
  canDetect,
  canStart,
  hasEvent,
  busy,
  outcome,
  onStart,
  onStop,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraOn: boolean;
  canDetect: boolean;
  canStart: boolean;
  hasEvent: boolean;
  busy: boolean;
  outcome?: Outcome;
  onStart: () => void;
  onStop: () => void;
}) {
  const frameRing = outcome ? `ring-4 ${OUTCOME[outcome].ring}` : "";

  return (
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
            <Camera className="mx-auto h-10 w-10 text-white/35" aria-hidden />
            <p className="mt-3 text-sm text-white/65">
              {hasEvent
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
            disabled={!canStart || busy || !canDetect}
            onClick={onStart}
            className={`${pillPrimary} flex-1 sm:flex-none`}
          >
            <Camera className="h-4 w-4" aria-hidden />
            Start camera
          </button>
        ) : (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-white px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 sm:flex-none"
          >
            <CameraOff className="h-4 w-4" aria-hidden />
            Stop camera
          </button>
        )}
      </div>

      {!canDetect && (
        <p className="mt-3 text-xs leading-5 text-white/65">
          This browser can&apos;t read QR codes with the camera. Use manual
          entry, or open this page in Chrome on Android.
        </p>
      )}
    </section>
  );
}
