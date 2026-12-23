"use client";

import Link from "next/link";
import { FiArrowRight, FiPlay } from "react-icons/fi";
import { FaStarOfLife } from "react-icons/fa";
import GhostFibers from "@/components/GhostFibers";
import { headingFont } from "@/fonts/fonts";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]";

export default function Hero() {
  return (
    <section className="relative isolate w-full overflow-hidden bg-white border-black px-5 pb-16 pt-14 font-jakarta sm:px-8 md:pt-20 lg:px-10 lg:pt-18 2xl:px-24">
      {/* Animated background */}
      <div className="pointer-events-none absolute inset-0 z-0 w-full">
        <GhostFibers
          glowColor="#14b8a6"
          layers={3}
          twist={1.2}
          threads={100}
          fiberStyle="dots"
          depthOfField={1.1}
          hoverEffect="focus"
          intro
          mouseInteraction
          lineColor="#99f6e4"
          secondaryColor="#0f766e"
          gradient="across"
          waves={0.8}
          volume={0.5}
          spread={1}
          scale={1}
          rotation={18}
          perspective={0.65}
          density={1}
          thickness={1}
          tips={1}
          foldGlow={0.3}
          speed={1}
          flow={0.25}
          rollSpeed={0.15}
          focusDepth={0}
          particles={0.2}
          sparkle={0.3}
          glow={0.2}
          brightness={1}
          vignette={0.3}
          grain={0.06}
          mouseStrength={1}
          pulseOnClick
          lightMode
          dpr={undefined}
        />
      </div>

      {/* Readability wash behind the copy, then a fade into the next section */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_60%_40%_at_50%_25%,rgba(255,255,255,0.92),rgba(255,255,255,0.2)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-48 bg-gradient-to-t from-white to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-[1120px]">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <h1
            className={`${headingFont.className} text-balance text-[clamp(2.4rem,7.5vw+0.5rem,6rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-[#0a0a0a]`}
          >
            Every guest. Every access point.{" "}
            <span className="block">
              All under control{" "}
              <FaStarOfLife
                aria-hidden="true"
                className="inline-block size-[0.5em] align-baseline text-[#1e9579]"
              />
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-black/60 sm:text-lg">
            Liinke brings guest management, secure event access, and real-time
            attendance into one powerful platform.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="#"
              className={`group inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-[#1e9579] px-6 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_24px_-10px_rgba(15,118,110,0.7)] transition-colors hover:bg-[#197e65] ${focusRing}`}
            >
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-white/25">
                <FiPlay className="size-2.5 fill-white" />
              </span>
              Book a Demo
            </Link>
            <Link
              href="#"
              className={`group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-black/10 bg-white/80 px-6 text-sm font-semibold text-[#0a0a0a] backdrop-blur transition-colors hover:border-black/40 ${focusRing}`}
            >
              See all features
              <FiArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
