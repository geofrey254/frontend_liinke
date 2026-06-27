import Link from "next/link";
import { FaStarOfLife } from "react-icons/fa";

export function CtaFooter() {
  return (
    <section className="bg-black">
      <div className="container-px mx-auto py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
              Get Started Today
            </p>
            <h2 className="mt-4 flex flex-wrap items-center gap-3 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-[44px] md:text-6xl w-[80%]">
              Run events with confidence{" "}
              <FaStarOfLife className="inline-block w-8 h-8 relative -top-[0.125rem]" />
            </h2>
          </div>

          <div>
            <p className="max-w-md text-base leading-relaxed text-white/45">
              Replace manual guest management, reduce operational risk, and gain
              complete visibility into every event.
            </p>
            <p className="mt-3 text-sm text-white/35">
              Manage access. Track attendance. Operate smarter.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="#get-started"
                className="bg-teal-600 text-white hover:bg-gray-200 hover:text-black px-6 py-3 rounded-3xl text-sm font-semibold transition-colors duration-200"
              >
                Start Free
              </Link>
              <Link
                href="#book-demo"
                className="bg-transparent border border-gray-700 text-white hover:bg-gray-800  px-6 py-3 rounded-3xl text-sm font-semibold transition-colors duration-200"
              >
                Schedule a Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
