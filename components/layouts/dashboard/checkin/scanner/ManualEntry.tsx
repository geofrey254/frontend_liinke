"use client";

import { useState } from "react";
import { Keyboard, LoaderCircle, ScanLine } from "lucide-react";
import { panel, pillDark, pillOutline } from "./styles";
import type { ValidateStatus } from "./types";

export function ManualEntry({
  canDetect,
  canSubmit,
  busy,
  onValidate,
}: {
  canDetect: boolean;
  canSubmit: boolean;
  busy: boolean;
  onValidate: (payload: string) => Promise<ValidateStatus>;
}) {
  const [open, setOpen] = useState(false);
  const [payload, setPayload] = useState("");
  const visible = open || !canDetect;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const status = await onValidate(payload.trim());
    if (status === "result") setPayload("");
  }

  return (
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
            onClick={() => setOpen((o) => !o)}
            aria-expanded={visible}
            aria-controls="manual-entry"
            className={`${pillOutline} !px-4 !py-1.5`}
          >
            <Keyboard className="h-4 w-4" aria-hidden />
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>

      {visible && (
        <form
          id="manual-entry"
          onSubmit={submit}
          className="mt-4 flex flex-col gap-3"
        >
          <label className="block">
            <span className="text-sm font-semibold text-black">
              QR content
            </span>
            <textarea
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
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
            disabled={!canSubmit || !payload.trim() || busy}
            className={pillDark}
          >
            {busy ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <ScanLine className="h-4 w-4" aria-hidden />
            )}
            Validate pass
          </button>
        </form>
      )}
    </section>
  );
}
