"use client";
import Link from "next/link";
import Image from "next/image";
import { FiCheckCircle } from "react-icons/fi";
import { useSession } from "next-auth/react";
import OnboardSignedOut from "./Onboardsignedout";

const highlights = [
  {
    title: "Import guests in minutes",
    description: "Upload a CSV or Excel list and issue secure passes in bulk.",
  },
  {
    title: "Control who goes where",
    description: "Set access levels and zones for VIPs, staff, media and more.",
  },
  {
    title: "Scan with confidence",
    description: "Validate entry at every gate, even when the internet drops.",
  },
  {
    title: "Watch attendance live",
    description: "Track check-ins and arrivals as your event unfolds.",
  },
];

export default function OnboardShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: session } = useSession();

  if (!session?.user) {
    return <OnboardSignedOut />;
  }
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8f8f8] px-4 py-8 md:px-6 md:py-12 2xl:px-24">
      {/* Soft teal glow, purely decorative */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-120 w-120 rounded-full bg-teal-600/10 blur-3xl"
      />

      <div className="relative mx-auto flex max-w-300 flex-col gap-8 lg:gap-0">
        {/* Top bar: logo is visible on every breakpoint */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="Liinke home"
            className="inline-flex w-fit items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
          >
            <Image
              src="/logos/cropped.png"
              alt="Liinke Logo"
              width={500}
              height={500}
              priority
              className="w-28 md:w-32"
            />
          </Link>
        </header>

        <div className="grid items-start gap-10 lg:min-h-[calc(100vh-14rem)] lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-16">
          {/* Intro */}
          <section className="flex flex-col gap-10 lg:pr-4">
            <div className="max-w-140">
              <h1 className="mb-5 text-[clamp(2.2rem,5vw,4.4rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-black">
                Set up your organization workspace.
              </h1>

              <p className="max-w-120 text-base leading-[1.75] text-black/55">
                Tell us about your organization so we can tailor Liinke to the
                way you run events, from guest lists to the front gate.
              </p>
            </div>

            <ul className="hidden max-w-140 gap-x-8 gap-y-6 sm:grid sm:grid-cols-2">
              {highlights.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <FiCheckCircle
                    aria-hidden
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-black">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-black/55">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Form card */}
          <section className="w-full">
            <div className="mx-auto w-full max-w-130 rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.35)] md:p-8 lg:ml-auto lg:mr-0">
              {children}
            </div>

            <p className="mx-auto mt-5 max-w-130 text-center text-xs leading-relaxed text-black/45 lg:text-right">
              You can change these details later in your workspace settings.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
