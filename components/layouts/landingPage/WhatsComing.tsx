import type { ReactNode } from "react";
import { headingFont } from "@/fonts/fonts";

type IllustrationKind =
  | "insights"
  | "seating"
  | "forecast"
  | "badge"
  | "wallet"
  | "roll-call";

interface ComingItem {
  illustration: IllustrationKind;
  title: string;
  description: string;
}

const COMING: ComingItem[] = [
  {
    illustration: "insights",
    title: "AI-powered attendance insights",
    description:
      "Predictive models that surface operational risks before they escalate and optimize guest flow in real time.",
  },
  {
    illustration: "seating",
    title: "Seating automation",
    description:
      "Automatically assign and manage seating based on attendee category, preferences, and venue layout.",
  },
  {
    illustration: "forecast",
    title: "Crowd forecasting",
    description:
      "Predictive arrival patterns, gate congestion alerts, and peak load estimates — built from your event history.",
  },
  {
    illustration: "badge",
    title: "Badge printing",
    description:
      "On-demand physical badge printing integrated with digital pass generation and live accreditation updates.",
  },
  {
    illustration: "wallet",
    title: "Wallet integrations",
    description:
      "Native Apple Wallet and Google Wallet support so guests have passes on their lock screen, always.",
  },
  {
    illustration: "roll-call",
    title: "Emergency roll-call",
    description:
      "Instant headcounts by zone or category in emergency scenarios — with one tap from the operations dashboard.",
  },
];

function FeatureIllustration({ kind }: { kind: IllustrationKind }) {
  let artwork: ReactNode;

  switch (kind) {
    case "insights":
      artwork = (
        <div className="w-full max-w-64 rounded-xl border border-black/5 bg-white p-3 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-semibold text-ink/45">
                Attendance insights
              </p>
              <p className="mt-1 text-sm font-bold text-ink">+18% expected</p>
            </div>
            <span className="mt-1 size-2 rounded-full bg-teal-500" />
          </div>
          <div className="mt-3 flex h-10 items-end gap-1.5">
            <span className="h-3 flex-1 rounded-t bg-teal-200" />
            <span className="h-5 flex-1 rounded-t bg-teal-300" />
            <span className="h-4 flex-1 rounded-t bg-teal-200" />
            <span className="h-7 flex-1 rounded-t bg-teal-400" />
            <span className="h-6 flex-1 rounded-t bg-teal-300" />
            <span className="h-10 flex-1 rounded-t bg-teal-600" />
          </div>
        </div>
      );
      break;
    case "seating":
      artwork = (
        <div className="flex items-center gap-4">
          <div className="grid grid-cols-4 gap-2 rounded-xl bg-white p-3 shadow-sm">
            {[
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              "10",
              "11",
              "12",
            ].map((seat) => (
              <span
                key={seat}
                className={`flex size-5 items-center justify-center rounded-full text-[8px] ${
                  seat === "6" || seat === "7"
                    ? "bg-teal-600 text-white"
                    : "bg-gray-100 text-ink/45"
                }`}
              >
                {seat}
              </span>
            ))}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/40">
              Table 04
            </p>
            <p className="mt-1 text-xs font-bold text-ink">8 guests assigned</p>
          </div>
        </div>
      );
      break;
    case "forecast":
      artwork = (
        <div className="flex w-full max-w-64 items-end gap-3">
          <div className="flex-1 rounded-xl bg-white p-3 shadow-sm">
            <p className="text-[10px] font-semibold text-ink/45">
              Gate activity
            </p>
            <div className="mt-3 flex h-12 items-end gap-1">
              <span className="h-3 flex-1 rounded-t bg-teal-100" />
              <span className="h-5 flex-1 rounded-t bg-teal-200" />
              <span className="h-4 flex-1 rounded-t bg-teal-200" />
              <span className="h-8 flex-1 rounded-t bg-teal-400" />
              <span className="h-11 flex-1 rounded-t bg-teal-600" />
              <span className="h-7 flex-1 rounded-t bg-teal-300" />
            </div>
          </div>
          <div className="rounded-lg bg-teal-700 px-3 py-2 text-white">
            <p className="text-[9px] uppercase tracking-wide text-white/65">
              Peak
            </p>
            <p className="mt-1 text-xs font-bold">6:30 PM</p>
          </div>
        </div>
      );
      break;
    case "badge":
      artwork = (
        <div className="w-44 rotate-[-2deg] rounded-lg border border-black/10 bg-white p-3 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase tracking-wider text-teal-700">
              Event pass
            </span>
            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[8px] font-bold text-teal-700">
              VIP
            </span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="size-9 rounded-full bg-teal-100" />
            <div className="flex-1">
              <span className="block h-2 w-20 rounded bg-ink/70" />
              <span className="mt-1.5 block h-1.5 w-14 rounded bg-ink/15" />
            </div>
          </div>
          <span className="mt-4 block h-1 rounded bg-teal-600/80" />
        </div>
      );
      break;
    case "wallet":
      artwork = (
        <div className="relative h-24 w-48">
          <div className="absolute right-0 top-0 h-20 w-36 rotate-6 rounded-xl border border-black/5 bg-white p-3 shadow-sm">
            <p className="text-[9px] font-bold uppercase tracking-wide text-ink/40">
              Digital pass
            </p>
            <span className="mt-3 block h-2 w-20 rounded bg-ink/15" />
            <span className="mt-1.5 block h-1.5 w-14 rounded bg-ink/10" />
          </div>
          <div className="absolute bottom-0 left-0 h-20 w-36 -rotate-3 rounded-xl bg-teal-700 p-3 text-white shadow-md">
            <p className="text-[9px] font-bold uppercase tracking-wide text-white/65">
              Event access
            </p>
            <p className="mt-2 text-xs font-bold">Nairobi Summer</p>
            <p className="mt-1 text-[9px] text-white/70">DEC 28 · VIP</p>
          </div>
        </div>
      );
      break;
    case "roll-call":
      artwork = (
        <div className="w-full max-w-64 rounded-xl border border-black/5 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold text-ink/45">
              Venue roll-call
            </p>
            <span className="rounded-full bg-teal-50 px-2 py-1 text-[8px] font-bold uppercase text-teal-700">
              Live
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              ["Main hall", "128 accounted"],
              ["North gate", "42 accounted"],
            ].map(([zone, count]) => (
              <div key={zone} className="rounded-lg bg-gray-50 p-2">
                <p className="text-[9px] font-semibold text-ink/50">{zone}</p>
                <p className="mt-1 text-[9px] font-bold text-teal-700">
                  {count}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
      break;
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-36 items-center justify-center overflow-hidden rounded-xl border border-teal-900/5 bg-teal-50 p-4"
    >
      {artwork}
    </div>
  );
}

export function WhatsComing() {
  return (
    <section className="bg-gray-100 py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
      <div className="px-4 md:px-6 2xl:px-24 mx-auto">
        <div className="flex flex-col gap-6 lg:gap-24 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              className={`${headingFont.className} mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink md:text-6xl 2xl:text-7xl`}
            >
              More than event passes
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-ink/55">
            Liinke is evolving into a complete guest operations platform. These
            capabilities are in active development.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COMING.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-line-soft bg-white p-5 sm:p-6"
            >
              <div className="relative">
                <FeatureIllustration kind={item.illustration} />
                <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 shadow-sm">
                  Soon
                </span>
              </div>
              <h3 className="mt-5 text-[15px] font-bold text-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/50">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
