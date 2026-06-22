import React from "react";
import SectionLabel from "./SectionLabel";
import Link from "next/link";

// data
import { stats } from "@/data/about";

export default function AboutHero() {
  return (
    <section className="relative bg-black overflow-hidden">
      <div className="mx-auto px-4 pt-25 pb-20 md:px-6 2xl:px-24 flex flex-col lg:flex-row gap-10 lg:gap-16 items-center justify-between">
        <div className="max-w-190">
          <div className="mb-7">
            <SectionLabel text="About Liinke" />
          </div>
          <h1 className="font-extrabold leading-[1.05] tracking-[-0.04em] text-white mb-8 text-[clamp(2.8rem,6vw,5.5rem)] font-['Plus_Jakarta_Sans',sans-serif]">
            We built the infrastructure that event organizers never had. ✳
          </h1>
          <p className="text-[1.1rem] leading-[1.75] text-white/50 max-w-150 mb-12 font-['Plus_Jakarta_Sans',sans-serif]">
            Liinke exists because the access control layer of event management
            has always been broken — and everyone accepted it as normal. We didn
            {"'"}t.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              See the product
            </Link>
            <Link
              href="mailto:hello@liinke.io"
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </div>

      {/* Stats bar at bottom of hero */}
      <div className="border-t border-white/[0.07]">
        <div className="mx-auto grid grid-cols-4 about-stats-bar py-6 px-4 md:px-6 2xl:px-24">
          {stats.map((s, i) => (
            <div
              key={i}
              className={`px-7 py-9 font-['Plus_Jakarta_Sans',sans-serif] ${
                i < stats.length - 1 ? "border-r border-white/[0.07]" : ""
              }`}
            >
              <div className="text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold text-[#1e9579] tracking-[-0.04em] leading-none mb-2">
                {s.value}
              </div>
              <div className="text-[0.8rem] text-white/35 font-normal leading-[1.4]">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
