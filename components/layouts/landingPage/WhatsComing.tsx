import {
  HiOutlineSparkles,
  HiOutlineUsers,
  HiOutlineCloud,
  HiOutlinePrinter,
  HiOutlineWallet,
  HiOutlineBellAlert,
} from "react-icons/hi2";
import type { IconType } from "react-icons";
import { FaStarOfLife } from "react-icons/fa";

interface ComingItem {
  icon: IconType;
  title: string;
  description: string;
}

const COMING: ComingItem[] = [
  {
    icon: HiOutlineSparkles,
    title: "AI-powered attendance insights",
    description:
      "Predictive models that surface operational risks before they escalate and optimize guest flow in real time.",
  },
  {
    icon: HiOutlineUsers,
    title: "Seating automation",
    description:
      "Automatically assign and manage seating based on attendee category, preferences, and venue layout.",
  },
  {
    icon: HiOutlineCloud,
    title: "Crowd forecasting",
    description:
      "Predictive arrival patterns, gate congestion alerts, and peak load estimates — built from your event history.",
  },
  {
    icon: HiOutlinePrinter,
    title: "Badge printing",
    description:
      "On-demand physical badge printing integrated with digital pass generation and live accreditation updates.",
  },
  {
    icon: HiOutlineWallet,
    title: "Wallet integrations",
    description:
      "Native Apple Wallet and Google Wallet support so guests have passes on their lock screen, always.",
  },
  {
    icon: HiOutlineBellAlert,
    title: "Emergency roll-call",
    description:
      "Instant headcounts by zone or category in emergency scenarios — with one tap from the operations dashboard.",
  },
];

export function WhatsComing() {
  return (
    <section className="bg-gray-100 py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
      <div className="container-px mx-auto">
        <div className="flex flex-col gap-6 lg:gap-24 lg:flex-row lg:items-end lg:justify-left">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
              What{"'"}s Coming
            </p>
            <h2 className="mt-4 flex items-center gap-2 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
              More than event passes
              <span className="inline-block text-[0.75em]">
                {" "}
                <FaStarOfLife />
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-ink/55">
            Liinke is evolving into a complete guest operations platform. These
            capabilities are in active development.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COMING.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-line-soft bg-white p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                    <Icon size={18} />
                  </span>
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700">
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
