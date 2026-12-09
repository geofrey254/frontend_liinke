"use client";

import { useState } from "react";
import { Mail, RotateCw, X } from "lucide-react";
import { Skeleton, Spinner, panel } from "../overview/UI";
import { RoleBadge } from "./RoleBadge";
import type { Invitation } from "./types";

const STATUS_STYLE: Record<Invitation["status"], string> = {
  pending: "border-teal-600 text-teal-700",
  accepted: "border-black bg-black text-white",
  revoked: "border-red-400 text-red-700",
  expired: "border-black/25 text-black/50",
};

export function InvitationList({
  invitations,
  loading,
  onResend,
  onRevoke,
}: {
  invitations: Invitation[];
  loading: boolean;
  onResend: (id: number) => Promise<boolean>;
  onRevoke: (id: number) => Promise<boolean>;
}) {
  const [busyId, setBusyId] = useState<number | null>(null);

  async function act(id: number, fn: (id: number) => Promise<boolean>) {
    setBusyId(id);
    await fn(id);
    setBusyId(null);
  }

  return (
    <section className={`${panel} p-5 md:p-6`}>
      <h3 className="text-xl font-extrabold tracking-tight text-black">
        Invitations
      </h3>
      <p className="mt-1 text-sm text-black/60">
        Track and manage invitations you&apos;ve sent.
      </p>

      <div className="mt-5">
        {loading ? (
          <div role="status" className="flex flex-col gap-3">
            <span className="sr-only">Loading invitations</span>
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : invitations.length === 0 ? (
          <p className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-black/25 px-6 py-10 text-center text-sm text-black/55">
            <Mail className="h-6 w-6 text-black/30" aria-hidden />
            You haven&apos;t invited anyone yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {invitations.map((item) => {
              const pending = item.status === "pending";
              const busy = busyId === item.id;
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-black/15 bg-white p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-black">
                      {item.email}
                    </p>
                    <p className="mt-0.5 text-sm text-black/55">
                      {pending ? "Expires" : "Expired"}{" "}
                      {new Date(item.expires_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={item.role} />
                    <span
                      className={`rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[item.status]}`}
                    >
                      {item.status}
                    </span>
                    {pending && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void act(item.id, onResend)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-black px-4 text-sm font-semibold text-black transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                        >
                          {busy ? (
                            <Spinner className="h-3.5 w-3.5" />
                          ) : (
                            <RotateCw className="h-3.5 w-3.5" aria-hidden />
                          )}
                          Resend
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void act(item.id, onRevoke)}
                          aria-label={`Revoke invitation for ${item.email}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-red-400 text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                        >
                          <X className="h-4 w-4" aria-hidden />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
