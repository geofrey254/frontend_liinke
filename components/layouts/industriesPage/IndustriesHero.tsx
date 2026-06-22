import {
  HiCheckCircle,
  HiMicrophone,
  HiBuildingOffice2,
  HiAcademicCap,
  HiGlobeAlt,
} from "react-icons/hi2";

import SectionLabel from "./SectionLabel";

export default function IndustriesHero() {
  const verticals = [
    { label: "Conferences & Summits", icon: HiMicrophone },
    { label: "Corporate Events", icon: HiBuildingOffice2 },
    { label: "Universities & Graduations", icon: HiAcademicCap },
    { label: "Government & NGO Events", icon: HiGlobeAlt },
  ];

  const stats = [
    { name: "Conferences", stat: "500+", sub: "multi-day events managed" },
    { name: "Corporate", stat: "2,400", sub: "staff-hours saved per org/year" },
    { name: "Universities", stat: "50K+", sub: "graduation guests managed" },
    { name: "Governments", stat: "99.9%", sub: "security incident prevention" },
  ];

  return (
    <section className="bg-neutral-950 pt-[68px] px-4 md:px-6 2xl:px-24">
      <div className="mx-auto px-7 pt-24 pb-20">
        <div className="max-w-full">
          <div className="mb-6">
            <SectionLabel text="Industries" />
          </div>
          <h1 className="text-[clamp(2.8rem,6vw,5rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-white mb-7">
            Built for the organizations that make events happen ✳
          </h1>
          <p className="text-[1.05rem] leading-[1.75] text-white/42 mb-12 max-w-[580px]">
            Every event type carries different access requirements, different
            guest profiles, and different consequences for failure. Liinke is
            built for all of them — with the same reliability and zero-tolerance
            for failure on the day.
          </p>
          <div className="flex gap-2.5 flex-wrap">
            {verticals.map(({ label, icon: Icon }, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-[0.78rem] font-semibold text-white/55 border border-white/10 rounded-full px-4 py-1.5"
              >
                <Icon className="text-teal-500 text-sm shrink-0" />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="border-t border-white/[0.07]">
        <div className="mx-auto grid grid-cols-2 md:grid-cols-4">
          {stats.map((item, i) => (
            <div
              key={i}
              className={`px-5 py-8 ${i < stats.length - 1 ? "border-r border-white/[0.07]" : ""}`}
            >
              <div className="text-[1.6rem] font-extrabold text-teal-500 tracking-[-0.04em] leading-none mb-1.5">
                {item.stat}
              </div>
              <div className="text-[0.75rem] font-bold text-white/70 mb-0.5">
                {item.name}
              </div>
              <div className="text-[0.65rem] text-white/30 leading-snug">
                {item.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
