import { Button } from "@/components/ui/button";

import Image from "next/image";
import Link from "next/link";

// icons
import { FaStarOfLife } from "react-icons/fa";
import { HiOutlinePlay } from "react-icons/hi";

export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-white py-16 lg:py-14 2xl:py-8 px-4 md:px-6 2xl:px-24 flex justify-center items-center min-h-screen 2xl:min-h-[40vh]"
    >
      <div className="container-px mx-auto grid grid-cols-1 items-center gap-16 lg:grid-cols-2 lg:gap-12">
        {/* Left: copy */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
            Liinke Product Overview
          </p>

          <h1 className="mt-5 text-[40px] font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
            The Complete Guest Operations Platform{" "}
            <span className="inline-block align-middle text-[0.85em]">
              <FaStarOfLife />
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-ink/55">
            Create, distribute, manage, and validate guest access for events at
            any scale. From graduations to government summits, Liinke gives
            organizations complete control.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button variant="outline" size="lg" asChild>
              <Link href="#features">See all features →</Link>
            </Button>
            <Link
              href="#book-demo"
              className="flex items-center gap-2 bg-teal-600 text-white hover:bg-teal-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                <HiOutlinePlay size={11} />
              </span>
              Book a Demo
            </Link>
          </div>

          <div className="mt-14 hidden border-l-2 border-line pl-3 text-sm text-ink/35 lg:block">
            Scroll down to explore
          </div>
        </div>

        {/* Right: dashboard mockup */}
        <div className="relative mx-auto h-[300px] w-full max-w-[550px] sm:h-[460px] lg:h-[480px]">
          {/* Main dashboard card */}
          <div className="absolute left-0 -top-10 md:top-0 w-full">
            <Image
              src="/illustrations/dashboardcard.png"
              alt="Dashboard Mockup"
              width={500}
              height={500}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Recent check-ins floating card */}
          <div className="absolute top-28 md:bottom-0 right-0 md:-left-20 w-[78%] ">
            <Image
              src="/illustrations/checkincard.png"
              alt="Recent Check-ins"
              width={500}
              height={500}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
