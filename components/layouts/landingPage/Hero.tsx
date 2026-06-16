import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative bg-white overflow-hidden">
      {/* Subtle grid texture */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-ellipse(80%_60%_at_50%_50%,black,transparent)]" />

      {/* Top border accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-emerald-500/40" />

      <div className="relative mx-auto flex min-h-svh w-full max-w-7xl items-center px-6 py-24 sm:px-8 lg:px-12">
        <div className="grid w-full items-center gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24">
          {/* ── Left Column ── */}
          <div className="flex flex-col">
            {/* Headline */}
            <h1 className="mt-7 text-5xl font-bold leading-[1.08] tracking-tight text-black sm:text-6xl lg:text-7xl">
              The Complete <br />
              <span className="text-emerald-700">Guest Operations</span> <br />
              Platform{" "}
            </h1>

            {/* Body copy */}
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-slate-400">
              Issue, distribute, and validate accreditation for events at any
              scale — from corporate summits to government ceremonies. One
              platform, zero gaps.
            </p>

            {/* CTAs */}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="bg-emerald-500 px-7 text-slate-950 hover:bg-emerald-400 focus-visible:ring-emerald-500"
              >
                <Link href="#get-started">Get Started</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-emerald-500/30 px-7 text-emerald-500 hover:bg-emerald-500/10 hover:border-emerald-500/30 focus-visible:ring-emerald-500/30"
              >
                <Link href="#book-a-demo">Book a Demo</Link>
              </Button>
            </div>

            {/* Trust strip */}
            <div className="mt-12 flex items-center gap-6 border-t border-emerald-500/30 pt-8">
              {[
                ["99.9%", "Uptime SLA"],
                ["2M+", "Passes Issued"],
                ["ISO 27001", "Certified"],
              ].map(([stat, label]) => (
                <div key={label} className="flex flex-col">
                  <span className="font-mono text-base font-semibold text-black">
                    {stat}
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right Column — Access Pass Card ── */}
          <div className="relative flex items-center justify-center">
            {/* Faint geometric accent rings */}
            <div className="absolute -top-12 -right-12 h-64 w-64 rounded-full border border-white/5" />
            <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full border border-emerald-500/10" />

            <div className="w-full max-w-sm">
              <HeroIllustration />

              {/* Below card — mini activity feed */}
              <div className="mt-3 overflow-hidden rounded-xl border border-white/8 bg-emerald-100 px-5 py-4">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-slate-600">
                  Recent Activity
                </p>
                <div className="space-y-2.5">
                  {[
                    ["Gate B2 — Entry scanned", "just now", "emerald"],
                    ["Pass issued via bulk CSV", "2m ago", "slate"],
                    ["James Adeyemi — checked in", "4m ago", "slate"],
                  ].map(([msg, time, color]) => (
                    <div
                      key={msg}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            color === "emerald"
                              ? "bg-emerald-400"
                              : "bg-slate-600"
                          }`}
                        />
                        <span className="truncate text-xs text-slate-400">
                          {msg}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-slate-600">
                        {time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroIllustration() {
  return (
    <Image
      src="/illustrations/hero2.png"
      alt="Illustration of a person holding a secure event pass, with a shield icon representing security and a network of connected dots representing large-scale events."
      width={800}
      height={400}
      className="h-auto w-full rounded-[1rem] object-cover"
    />
  );
}
