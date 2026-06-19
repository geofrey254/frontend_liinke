import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { FaStarOfLife } from "react-icons/fa";
import { HiOutlinePlay } from "react-icons/hi";

export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-white py-16 lg:py-12 2xl:py-6 px-4 md:px-8 2xl:px-24"
    >
      <div className="mx-auto grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left: copy */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-teal-600">
            Liinke Product Overview
          </p>

          <h1 className="mt-5 text-[clamp(28px,4vw,44px)] font-extrabold leading-[1.1] tracking-tight text-gray-900">
            The Complete Guest Operations Platform{" "}
            <span className="inline-flex align-middle text-teal-600 text-[0.7em]">
              <FaStarOfLife />
            </span>
          </h1>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-gray-500">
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
              className="flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            >
              <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white/20">
                <HiOutlinePlay size={10} />
              </span>
              Book a Demo
            </Link>
          </div>

          <p className="mt-12 hidden border-l-2 border-gray-200 pl-3 text-xs text-gray-300 lg:block">
            Scroll down to explore
          </p>
        </div>

        {/* Right: image composition */}
        <div className="relative w-full" style={{ aspectRatio: "4 / 3.2" }}>
          <div className="absolute top-28 right-28 w-[90%] 2xl:w-[70%] z-10  overflow-hidden">
            <Image
              src="/illustrations/dashboardcard.png"
              alt="Liinke dashboard overview"
              width={600}
              height={412}
              className="w-full h-auto block"
            />
          </div>

          <div className="absolute bottom-0 -left-28 2xl:left-0 2xl:bottom-8 w-[52%] 2xl:w-[42%] z-20 rounded-xl overflow-hidden">
            <Image
              src="/illustrations/checkincard.png"
              alt="Recent check-ins panel"
              width={360}
              height={270}
              className="w-full h-auto block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
