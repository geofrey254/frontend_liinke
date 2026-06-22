import Link from "next/link";
import CommandCenterMockup from "./mockups/CommandCenterMockup";
import { Label } from "./Label";

export default function ProductHero() {
  const pillars = [
    "Guest Management",
    "Access Control",
    "Live Operations",
    "Analytics",
  ];

  return (
    <section className="bg-black pt-[68px]">
      <div className="max-w-[1200px] mx-auto px-7 pt-20 pb-16">
        <div className="text-center max-w-[680px] mx-auto mb-16">
          <div className="mb-5">
            <Label text="Liinke Platform" />
          </div>
          <h1 className="font-sans text-[clamp(2.6rem,6vw,5rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-white mb-6">
            Built for how events actually work ✳
          </h1>
          <p className="font-sans text-[1.05rem] leading-[1.75] text-white/40 mb-10">
            One platform that handles every layer of guest operations — from the
            first invitation to the final attendance report.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              href="/"
              className="font-sans bg-teal-600 text-white px-8 py-[13px] rounded-full text-[0.9rem] no-underline font-semibold transition-colors duration-150 hover:bg-[#197e65]"
            >
              Start for free
            </Link>
            <a
              href="#pricing"
              className="font-sans text-white border border-white/20 px-8 py-[13px] rounded-full text-[0.9rem] no-underline font-semibold transition-colors duration-150 hover:border-white/50"
            >
              View pricing
            </a>
          </div>
        </div>

        <CommandCenterMockup />

        <div className="flex gap-2 justify-center flex-wrap mt-10">
          {pillars.map((p, i) => (
            <div
              key={i}
              className="font-sans text-[0.78rem] font-semibold text-white/60 border border-white/10 rounded-full px-[18px] py-[7px]"
            >
              {p}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
