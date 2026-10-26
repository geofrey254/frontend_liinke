"use client";

import Link from "next/link";
import { FiArrowRight, FiPlay } from "react-icons/fi";
import { FaStarOfLife } from "react-icons/fa";

// component imports
import DashboardCard from "./cards/DashboardCard";
import CheckInsCard from "./cards/CheckInsCard";

export default function HeroSection() {
  return (
    <section className="bg-white px-4 md:px-6 2xl:px-24 py-12 md:py-24 flex items-center">
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <div className="mx-auto w-full max-w-2xl lg:mx-0 lg:max-w-none">
            {" "}
            {/* Category label */}
            <p className="mb-3 font-jakarta text-[0.7rem] font-bold uppercase leading-snug tracking-[0.1em] text-[#1e9579] sm:text-[0.72rem]">
              NOT JUST TICKETS. TOTAL EVENT CONTROL.
            </p>
            {/* Headline */}
            <h1 className="mb-5 text-balance text-[clamp(2.1rem,5.5vw+0.5rem,3.8rem)] font-medium leading-[1.1] tracking-[-0.03em] text-[#0a0a0a] sm:mb-6">
              {" "}
              Every guest. Every access point. All under control{" "}
              <FaStarOfLife className="inline-block w-8 h-8 relative -top-[0.125rem]" />
            </h1>
            {/* Subtext */}
            <p className="mb-8 max-w-[34rem] text-[0.95rem] leading-[1.7] text-black/50 sm:mb-9 sm:text-base">
              {" "}
              Liinke brings guest management, secure event access, and real-time
              attendance into one powerful platform. Create and distribute
              passes, manage your guests, and control entry — from intimate
              gatherings to large-scale institutional events.
            </p>
            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <Link
                href="#"
                className="font-jakarta text-[#0a0a0a] border border-[#d0d0d0] px-7 py-3 rounded-full text-[0.9rem] font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 hover:border-[#0a0a0a]"
              >
                See all features <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="#"
                className="font-jakarta bg-[#1e9579] hover:bg-[#197e65] text-white px-7 py-3 rounded-full text-[0.9rem] font-semibold inline-flex items-center gap-2 transition-colors duration-150"
              >
                <span className="w-4.5 h-4.5 rounded-full bg-white/25 inline-flex items-center justify-center">
                  <FiPlay className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                Book a Demo
              </Link>
            </div>
          </div>

          {/* Right: stacked product cards */}
          <div className="relative h-15 hidden lg:block">
            <div className="absolute top-0 right-0 w-[88%] z-2">
              <DashboardCard />
            </div>
            <div className="absolute -bottom-4 2xl:-bottom-8 left-0 w-[64%] z-3">
              <CheckInsCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
