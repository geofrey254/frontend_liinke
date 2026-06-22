import SectionLabel from "./SectionLabel";
import { values } from "@/data/about";

export default function ValuesSection() {
  return (
    <section className="bg-white px-4 md:px-6 2xl:px-24 py-20">
      <div className="mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-[80px] items-start">
          {/* Left: sticky label */}
          <div className="sticky top-[90px]">
            <div className="mb-4">
              <SectionLabel text="Our Values" />
            </div>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.9rem,3.5vw,2.8rem)] font-[800] leading-[1.15] tracking-[-0.025em] text-[#0a0a0a] mb-5">
              Six things we actually believe.
            </h2>
            <p className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.95rem] leading-[1.7] text-[#0a0a0a]/50">
              Not a list of words we put on a wall. Principles that determine
              which features we build first, how we respond to failures, and who
              we hire.
            </p>
          </div>

          {/* Right: value cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {values.map((v, i) => (
              <div
                key={i}
                className="bg-[#fafafa] border border-[#ebebeb] rounded-[20px] px-[26px] py-7 cursor-default transition-[border-color,transform] duration-200 hover:border-[#1e9579]/35 hover:-translate-y-[3px]"
              >
                <div className="w-9 h-9 rounded-[10px] bg-[#f0faf7] border border-[#1e9579]/15 flex items-center justify-center mb-[18px]">
                  <span className="text-[#1e9579] text-[0.8rem] font-[800]">
                    ✳
                  </span>
                </div>
                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.95rem] font-[700] text-[#0a0a0a] mb-2.5 leading-[1.3]">
                  {v.title}
                </h3>
                <p className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.825rem] leading-[1.7] text-[#0a0a0a]/50">
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
