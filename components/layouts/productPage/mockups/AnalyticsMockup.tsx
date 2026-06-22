// data
import { weekBars, weekDays, reports } from "@/data/events";

export default function AnalyticsMockup() {
  return (
    <div className="border border-[#ebebeb] rounded-[18px] overflow-hidden bg-white shadow-[0_12px_40px_rgba(0,0,0,0.07)]">
      <div className="bg-[#f8f8f8] border-b border-[#ebebeb] px-5 py-3.5 flex justify-between items-center">
        <div>
          <div className="font-sans text-[0.875rem] font-bold text-black">
            Analytics Dashboard
          </div>
          <div className="font-sans text-[0.65rem] text-black/40 mt-px">
            TechSummit Global 2026 · All Gates
          </div>
        </div>
        <div className="font-sans text-[0.65rem] font-semibold text-black/40 border border-[#ebebeb] rounded-[6px] px-2.5 py-1.5">
          This week
        </div>
      </div>

      <div className="grid grid-cols-3 border-b border-[#ebebeb]">
        {[
          { v: "2,847", l: "Total scans", delta: "+12% vs last event" },
          { v: "96.7%", l: "Pass validity rate", delta: "+2.1% vs target" },
          { v: "2.8s", l: "Avg scan time", delta: "−0.4s vs last event" },
        ].map((k, i) => (
          <div
            key={i}
            className={`px-[18px] py-4 ${i < 2 ? "border-r border-[#ebebeb]" : ""}`}
          >
            <div
              className={`font-sans text-[1.5rem] font-extrabold tracking-[-0.04em] leading-none mb-1 ${
                i === 0 ? "text-teal" : "text-black"
              }`}
            >
              {k.v}
            </div>
            <div className="font-sans text-[0.62rem] text-black/40 mb-1">
              {k.l}
            </div>
            <div className="font-sans text-[0.6rem] text-teal-600 font-semibold">
              {k.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="px-[18px] py-4 border-b border-[#ebebeb]">
        <div className="font-sans text-[0.62rem] font-bold text-black/35 tracking-[0.08em] uppercase mb-3">
          Daily Check-Ins
        </div>
        <div className="flex gap-2 items-end h-[68px]">
          {weekBars.map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <div
                className="w-full rounded-t-[3px] min-h-[4px]"
                style={{
                  height: `${h}%`,
                  background: i === 2 ? "#1e9579" : "rgba(30,149,121,0.15)",
                }}
              />
              <span className="font-sans text-[0.52rem] text-black/30">
                {weekDays[i]}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="py-3.5">
        <div className="px-[18px] pb-2.5 font-sans text-[0.62rem] font-bold text-black/35 tracking-[0.08em] uppercase">
          Generated Reports
        </div>
        {reports.map((r, i) => (
          <div
            key={i}
            className={`flex justify-between items-center px-[18px] py-[9px] ${
              i < reports.length - 1 ? "border-b border-[#f8f8f8]" : ""
            }`}
          >
            <div>
              <div className="font-sans text-[0.78rem] font-semibold text-black">
                {r.name}
              </div>
              <div className="font-sans text-[0.62rem] text-black/35">
                {r.date}
              </div>
            </div>
            <span className="font-sans text-[0.62rem] font-bold text-black/40 bg-[#f8f8f8] border border-[#ebebeb] rounded-[4px] px-[7px] py-0.5">
              {r.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
