"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ValidateStatus } from "./types";
import { cameraErrorMessage } from "./utils";

const ERROR_UNLOCK_MS = 2500;
const DETECT_INTERVAL_MS = 120;

const subscribeNothing = () => () => {};
const supportsDetector = () => Boolean(window.BarcodeDetector);
const noDetectorOnServer = () => false;

/**
 * Owns the camera stream and QR detection loop. After a code is handed to
 * `onCode` the loop stays locked until `unlock()` is called, so one pass is
 * never validated twice.
 */
export function useCamera({
  onCode,
  onError,
}: {
  onCode: (value: string) => Promise<ValidateStatus>;
  onError: (message: string) => void;
}) {
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lockedRef = useRef(false);

  const canDetect = useSyncExternalStore(
    subscribeNothing,
    supportsDetector,
    noDetectorOnServer,
  );

  // The loop reads the latest callbacks through refs so a re-render never
  // tears down and restarts the camera stream.
  const onCodeRef = useRef(onCode);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onCodeRef.current = onCode;
    onErrorRef.current = onError;
  }, [onCode, onError]);

  useEffect(() => {
    if (!cameraOn) return;
    let frame = 0;
    let stopped = false;
    let lastRun = 0;
    let stream: MediaStream | null = null;
    let unlockTimer: ReturnType<typeof setTimeout> | undefined;
    const video = videoRef.current;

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

        const scanFrame = async (time: number) => {
          if (stopped) return;
          if (
            video &&
            video.readyState >= 2 &&
            !lockedRef.current &&
            time - lastRun >= DETECT_INTERVAL_MS
          ) {
            lastRun = time;
            try {
              const codes = await detector.detect(video);
              const value = codes[0]?.rawValue;
              if (value && !lockedRef.current && !stopped) {
                lockedRef.current = true;
                const status = await onCodeRef.current(value);
                // A network error shouldn't leave the scanner stuck.
                if (status === "error" && !stopped)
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
        onErrorRef.current(cameraErrorMessage(err));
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

  const unlock = useCallback(() => {
    lockedRef.current = false;
  }, []);

  return {
    videoRef,
    cameraOn,
    canDetect,
    start: useCallback(() => setCameraOn(true), []),
    stop: useCallback(() => setCameraOn(false), []),
    unlock,
  };
}
