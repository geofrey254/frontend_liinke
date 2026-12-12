"use client";

import Link from "next/link";
import { FiArrowRight, FiPlay } from "react-icons/fi";
import { FaStarOfLife } from "react-icons/fa";

// component imports
import DashboardCard from "./cards/DashboardCard";
import CheckInsCard from "./cards/CheckInsCard";
import ScanToast from "./cards/ScanToast";
import LaptopFrame from "./frames/Laptopframe";
import PhoneFrame from "./frames/Phoneframe";

export default function Hero() {
  return (
    <section className="overflow-x-clip bg-white px-5 pb-16 pt-12 sm:px-8 md:pt-20 lg:px-10 lg:pt-24 2xl:px-24">
      <div className="mx-auto w-full max-w-[1400px]">
        {/* Copy */}
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="mb-4 font-jakarta text-[0.7rem] font-bold uppercase leading-snug tracking-[0.1em] text-[#1e9579] sm:text-[0.72rem]">
            NOT JUST TICKETS. TOTAL EVENT CONTROL.
          </p>

          <h1 className="mb-5 text-balance font-jakarta text-[clamp(2.2rem,6vw+0.25rem,4.4rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#0a0a0a] sm:mb-6">
            Every guest. Every access point. All under control{" "}
            <FaStarOfLife
              aria-hidden="true"
              className="relative -top-[0.125rem] inline-block size-[0.6em] min-h-5 min-w-5 align-baseline"
            />
          </h1>

          <p className="mb-8 max-w-2xl text-pretty font-jakarta text-[0.95rem] leading-[1.7] text-black/50 sm:mb-9 sm:text-base">
            Liinke brings guest management, secure event access, and real-time
            attendance into one powerful platform. Create and distribute passes,
            manage your guests, and control entry — from intimate gatherings to
            large-scale institutional events.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="#"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#d0d0d0] px-7 py-3 font-jakarta text-[0.9rem] font-semibold text-[#0a0a0a] transition-colors duration-150 hover:border-[#0a0a0a]"
            >
              See all features <FiArrowRight className="size-4" />
            </Link>
            <Link
              href="#"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1e9579] px-7 py-3 font-jakarta text-[0.9rem] font-semibold text-white transition-colors duration-150 hover:bg-[#197e65]"
            >
              <span className="inline-flex size-[18px] items-center justify-center rounded-full bg-white/25">
                <FiPlay className="size-2.5 fill-white text-white" />
              </span>
              Book a Demo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
