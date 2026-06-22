import { FiCheck } from "react-icons/fi";

// data
import { recentScans } from "@/data/events";

export default function LiveScanningMockup() {
  return (
    <div className="border border-[#ebebeb] rounded-[18px] overflow-hidden bg-white shadow-[0_12px_40px_rgba(0,0,0,0.07)]">
      <div className="bg-teal-600 px-5 py-4 flex justify-between items-center">
        <div>
          <div className="font-sans text-[0.65rem] font-bold text-white/70 tracking-[0.1em] uppercase">
            Gate A — Main Entrance
          </div>
          <div className="font-sans text-[0.95rem] font-extrabold text-white">
            Scanning Active
          </div>
        </div>
        <div className="font-sans text-[0.6rem] font-bold text-white/80 bg-black/15 rounded-full px-2.5 py-1">
          ● LIVE
        </div>
      </div>

      <div className="px-5 py-5 border-b border-[#ebebeb] bg-teal-light">
        <div className="flex gap-4 items-center">
          <div className="w-[52px] h-[52px] rounded-[14px] bg-teal-light border-2 border-teal-600 flex items-center justify-center shrink-0">
            <FiCheck className="text-teal-600 text-2xl font-bold" />
          </div>
          <div>
            <div className="font-sans text-[0.65rem] font-semibold text-teal-600 tracking-[0.06em] mb-0.5">
              AUTHORIZED
            </div>
            <div className="font-sans text-[0.95rem] font-bold text-black">
              Dr. Sarah Chen
            </div>
            <div className="flex gap-2 mt-0.5">
              <span className="font-sans text-[0.65rem] text-teal-600 font-semibold">
                Delegate
              </span>
              <span className="font-sans text-[0.65rem] text-black/40">
                10:32 AM · Gate A
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 border-b border-[#ebebeb]">
        {[
          { v: "847", l: "Scanned today" },
          { v: "< 2.8s", l: "Avg scan time" },
          { v: "0", l: "Unauthorized" },
        ].map((s, i) => (
          <div
            key={i}
            className={`px-4 py-3 ${i < 2 ? "border-r border-[#ebebeb]" : ""}`}
          >
            <div className="font-sans text-[1.1rem] font-extrabold text-black tracking-[-0.03em]">
              {s.v}
            </div>
            <div className="font-sans text-[0.6rem] text-black/40 mt-0.5">
              {s.l}
            </div>
          </div>
        ))}
      </div>

      <div className="py-3.5">
        <div className="px-4 pb-2.5 font-sans text-[0.62rem] font-bold text-black/35 tracking-[0.08em] uppercase">
          Recent Scans
        </div>
        {recentScans.map((s, i) => (
          <div
            key={i}
            className={`flex justify-between items-center px-4 py-[9px] ${
              i < recentScans.length - 1 ? "border-b border-[#f8f8f8]" : ""
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                  s.ok
                    ? "bg-teal-light border-teal-600/20"
                    : "bg-[#fef0f0] border-[rgba(192,57,43,0.2)]"
                }`}
              >
                {s.ok ? (
                  <FiCheck className="text-teal-600 text-[0.55rem]" />
                ) : (
                  <span className="text-[#c0392b] text-[0.55rem]">✕</span>
                )}
              </div>
              <div>
                <div className="font-sans text-[0.75rem] font-semibold text-black">
                  {s.name}
                </div>
                {s.cat !== "—" && (
                  <div className="font-sans text-[0.6rem] text-teal-600 font-semibold">
                    {s.cat}
                  </div>
                )}
              </div>
            </div>
            <span className="font-sans text-[0.62rem] text-black/35">
              {s.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
