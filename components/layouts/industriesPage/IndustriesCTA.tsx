import Link from "next/link";
import SectionLabel from "./SectionLabel";

export default function IndustriesCTA() {
  return (
    <section className="bg-neutral-950">
      <div className="mx-auto px-4 md:px-6 2xl:px-24 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 items-center">
          <div className="max-w-[600px]">
            <div className="mb-5">
              <SectionLabel text="Get Started" />
            </div>
            <h2 className="text-[clamp(2.4rem,5vw,4rem)] font-extrabold leading-[1.1] tracking-[-0.04em] text-white">
              Tell us about your events ✳
            </h2>
          </div>
          <div>
            <p className="text-base leading-[1.75] text-white/42 mb-9">
              Every event type has different requirements. Our team will show
              you exactly how Liinke maps to your guest types, access zones, and
              operational context — in a 30-minute walkthrough.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link
                href="/product"
                className="bg-teal-600 hover:bg-teal-700 text-white px-9 py-3.5 rounded-full text-[0.95rem] font-semibold transition-colors"
              >
                Start for free
              </Link>
              <a
                href="mailto:hello@liinke.io"
                className="text-white border border-white/20 hover:border-white/50 px-9 py-3.5 rounded-full text-[0.95rem] font-semibold transition-colors"
              >
                Book a walkthrough
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
