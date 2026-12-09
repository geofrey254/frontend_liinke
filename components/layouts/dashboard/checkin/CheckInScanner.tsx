"use client";

import { useEffect } from "react";
import { CameraPanel } from "./scanner/CameraPanel";
import { ErrorBanner } from "./scanner/ErrorBanner";
import { ManualEntry } from "./scanner/ManualEntry";
import { ResultCard } from "./scanner/ResultCard";
import { SessionPanel } from "./scanner/SessionPanel";
import { SetupPanel } from "./scanner/SetupPanel";
import { useCamera } from "./scanner/useCamera";
import { useScanSession } from "./scanner/useScanSession";
import { useScannerSetup } from "./scanner/useScannerSetup";

const AUTO_ADVANCE_MS = 3500;

export default function CheckInScanner() {
  const setup = useScannerSetup();
  const session = useScanSession({
    eventId: setup.eventId,
    eventDayId: setup.eventDayId,
    zoneId: setup.zoneId,
  });
  const camera = useCamera({
    onCode: session.validate,
    onError: session.setError,
  });

  const { clearResult } = session;
  const { unlock } = camera;
  const nextScan = () => {
    unlock();
    clearResult();
  };

  // Accepted scans clear themselves so the queue keeps moving. Anything that
  // needs a human decision stays until the operator taps "Scan next".
  const accepted = session.result?.outcome === "accepted";
  const result = session.result;
  useEffect(() => {
    if (!camera.cameraOn || !accepted) return;
    const timer = setTimeout(() => {
      unlock();
      clearResult();
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [camera.cameraOn, accepted, result, unlock, clearResult]);

  function changeEvent(next: string) {
    setup.changeEvent(next);
    session.reset();
    camera.unlock();
  }

  const ready = Boolean(setup.eventId && setup.eventDayId);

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

      <SetupPanel setup={setup} onChangeEvent={changeEvent} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="flex flex-col gap-4">
          <CameraPanel
            videoRef={camera.videoRef}
            cameraOn={camera.cameraOn}
            canDetect={camera.canDetect}
            canStart={ready}
            hasEvent={Boolean(setup.eventId)}
            busy={session.busy}
            outcome={session.result?.outcome}
            onStart={() => {
              session.dismissError();
              camera.start();
            }}
            onStop={camera.stop}
          />
          {session.error && (
            <ErrorBanner
              message={session.error}
              onDismiss={session.dismissError}
            />
          )}
          {session.result && (
            <ResultCard
              result={session.result}
              autoAdvance={camera.cameraOn && accepted}
              onNext={nextScan}
            />
          )}
        </div>

        <div className="flex flex-col gap-6">
          <ManualEntry
            canDetect={camera.canDetect}
            canSubmit={ready}
            busy={session.busy}
            onValidate={session.validate}
          />
          <SessionPanel
            history={session.history}
            onClear={session.clearHistory}
          />
        </div>
      </div>

      <p className="text-xs leading-5 text-black/50">
        Camera scanning needs a secure (HTTPS) connection and camera permission.
      </p>
    </div>
  );
}
