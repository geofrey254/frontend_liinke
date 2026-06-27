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
      <div className="mx-auto pb-2 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <div>
            {/* Category label */}
            <div className="flex items-center gap-2 mb-6">
              <span className="text-[0.72rem] font-bold text-[#1e9579] tracking-[0.1em] uppercase font-jakarta">
                Liinke Product Overview
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-jakarta font-extrabold text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[1.1] tracking-[-0.03em] text-[#0a0a0a] mb-5">
              The Complete Guest Operations Platform{" "}
              <FaStarOfLife className="inline-block w-8 h-8 relative -top-[0.125rem]" />
            </h1>

            {/* Subtext */}
            <p className="font-jakarta text-base leading-[1.7] text-black/50 mb-9 max-w-[440px]">
              Create, distribute, manage, and validate guest access for events
              at any scale. From graduations to government summits, Liinke gives
              organizations complete control.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 mb-12">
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
                <span className="w-[18px] h-[18px] rounded-full bg-white/25 inline-flex items-center justify-center">
                  <FiPlay className="w-2.5 h-2.5 fill-white text-white" />
                </span>
                Book a Demo
              </Link>
            </div>

            {/* Scroll hint */}
            <div className="flex items-center gap-2">
              <div className="w-px h-5 bg-black/15" />
              <span className="font-jakarta text-[0.72rem] text-black/30 font-normal">
                Scroll down to explore
              </span>
            </div>
          </div>

          {/* Right: stacked product cards */}
          <div className="relative h-[460px] hidden lg:block">
            {/* Main dashboard card */}
            <div className="absolute top-0 right-0 w-[88%] z-[2]">
              <DashboardCard />
            </div>
            {/* Check-ins card — overlapping bottom-left */}
            <div className="absolute -bottom-4 2xl:-bottom-8 left-0 w-[64%] z-[3]">
              <CheckInsCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
