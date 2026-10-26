"use client";

import Link from "next/link";
import { FiArrowRight, FiRefreshCw, FiServer } from "react-icons/fi";

export default function ServerErrorPage() {
  return (
    <main className="flex md:min-h-dvh flex-col bg-[#f8f8f8] px-4 py-8 sm:px-6 sm:py-12 lg:py-14 2xl:px-24">
      {/* Content */}
      <section className="mx-auto my-auto flex w-full max-w-130 flex-col items-center py-10 sm:py-14">
        <div className="relative w-full overflow-hidden rounded-3xl border border-black/10 bg-white p-6 text-center shadow-[0_18px_50px_-28px_rgba(0,0,0,0.35)] sm:rounded-[28px] sm:p-10">
          {/* Oversized background code */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-2 select-none font-jakarta text-[clamp(7rem,32vw,11rem)] font-extrabold leading-none tracking-[-0.06em] text-black/4"
          >
            500
          </span>

          <div className="relative">
            {/* Icon */}
            <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl bg-[#1e9579]/10 text-[#1e9579] sm:size-16">
              <FiServer className="size-6 sm:size-7" aria-hidden="true" />
            </div>

            {/* Eyebrow */}
            <p className="mb-3 font-jakarta text-[0.72rem] font-bold uppercase tracking-widest text-[#1e9579]">
              Error 500
            </p>

            {/* Headline */}
            <h1 className="mb-4 text-balance font-jakarta text-[clamp(2rem,6vw,2.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black">
              Server Error
            </h1>

            {/* Subtext */}
            <p className="mx-auto mb-8 max-w-sm text-pretty font-jakarta text-sm leading-[1.7] text-black/55 sm:text-base">
              Oops! Something went wrong on our end. Please try again later.
            </p>

            {/* CTAs */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1e9579] px-7 py-3 font-jakarta text-[0.9rem] font-semibold text-white transition-colors duration-150 hover:bg-[#197e65] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e9579]"
              >
                <FiRefreshCw className="size-4" aria-hidden="true" />
                Try again
              </button>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#d0d0d0] px-7 py-3 font-jakarta text-[0.9rem] font-semibold text-[#0a0a0a] transition-colors duration-150 hover:border-[#0a0a0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
              >
                Back to home{" "}
                <FiArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
