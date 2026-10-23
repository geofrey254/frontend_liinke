"use client";
import Link from "next/link";
import Image from "next/image";
import { FiLock } from "react-icons/fi";
import { signIn } from "next-auth/react";

// A fixed 9x9 pattern that reads like a QR code. Purely decorative.
const PATTERN = [
  "111111101",
  "100001001",
  "101101110",
  "101101011",
  "100001100",
  "111111010",
  "000000110",
  "110101001",
  "011010111",
];

function GhostQr() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="grid grid-cols-9 gap-[3px] rounded-xl border border-black/10 bg-white p-3"
      >
        {PATTERN.flatMap((row, r) =>
          row
            .split("")
            .map((cell, c) => (
              <span
                key={`${r}-${c}`}
                className={`aspect-square rounded-[2px] ${
                  cell === "1" ? "bg-black/12" : "bg-transparent"
                }`}
              />
            )),
        )}
      </div>

      {/* Lock badge sits on top of the greyed-out code */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-600 text-white shadow-[0_10px_30px_-10px_rgba(13,148,136,0.8)] ring-8 ring-white">
          <FiLock aria-hidden className="h-6 w-6" />
        </span>
      </div>
    </div>
  );
}

export default function OnboardSignedOut() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f8f8] px-4 py-10">
      {/* Soft teal glow, same as the onboarding shell */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-120 w-120 rounded-full bg-teal-600/10 blur-3xl"
      />

      <div className="relative flex w-full max-w-sm flex-col items-center gap-8">
        <Link
          href="/"
          aria-label="Liinke home"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
        >
          <Image
            src="/logos/cropped.png"
            alt="Liinke Logo"
            width={500}
            height={500}
            priority
            className="w-28"
          />
        </Link>

        {/* The pass: top half is the locked code, bottom half is the message */}
        <div className="relative w-full rounded-[28px] border border-black/10 bg-white shadow-[0_18px_50px_-28px_rgba(0,0,0,0.35)]">
          <div className="px-8 pt-8 pb-7">
            <div className="mx-auto w-44">
              <GhostQr />
            </div>
          </div>

          {/* Perforation with side notches, like a tear-off ticket */}
          <div className="relative">
            <span
              aria-hidden
              className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-black/10 bg-[#f8f8f8] [clip-path:inset(0_0_0_50%)]"
            />
            <span
              aria-hidden
              className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-black/10 bg-[#f8f8f8] [clip-path:inset(0_50%_0_0)]"
            />
            <div className="mx-6 border-t-2 border-dashed border-black/10" />
          </div>

          <div className="flex flex-col items-center gap-6 px-8 pt-7 pb-8 text-center">
            <div>
              <h1 className="text-2xl font-extrabold leading-tight tracking-[-0.03em] text-black">
                Sign in to set up your workspace
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-black/55">
                Your organization workspace is tied to your account. Sign in to
                pick up where you left off.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3">
              <Link
                href="/login?callbackUrl=/onboarding"
                className="w-full rounded-full bg-teal-600 px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-teal-700"
              >
                Sign in
              </Link>

              <Link
                href="/"
                className="rounded-full px-6 py-3 text-sm font-semibold text-black/60 transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
              >
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
