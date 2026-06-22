import { BsCircleFill } from "react-icons/bs";

const bars = [28, 55, 90, 72, 48, 35, 20];
const barLabels = ["8A", "9A", "10A", "11A", "12P", "1P", "2P"];

export default function DashboardCard() {
  return (
    <div className="bg-white border border-[#e8e8e8] rounded-[20px] px-[22px] pt-[22px] pb-[18px] shadow-[0_12px_48px_rgba(0,0,0,0.09)] w-full">
      {/* Header */}
      <div className="flex justify-between items-start mb-[18px]">
        <div>
          <div className="font-semibold text-[0.72rem] text-black/35 tracking-[0.06em] uppercase mb-0.5 font-jakarta">
            Event Dashboard
          </div>
          <div className="font-bold text-[0.95rem] text-[#0a0a0a] font-jakarta">
            TechSummit Global 2026
          </div>
        </div>
        <div className="flex items-center gap-[5px] bg-[#f0faf7] border border-[#1e9579]/20 rounded-full px-[10px] py-1">
          <BsCircleFill className="text-[#1e9579] w-[6px] h-[6px]" />
          <span className="font-bold text-[0.6rem] text-[#1e9579] tracking-[0.06em] font-jakarta">
            LIVE
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex mb-5 border border-[#f0f0f0] rounded-xl overflow-hidden">
        {[
          { v: "1,247", l: "Checked In", teal: true },
          { v: "89", l: "VIP Arrivals", teal: false },
          { v: "83%", l: "Occupancy", teal: false },
        ].map((s, i) => (
          <div
            key={i}
            className={`flex-1 px-3.5 py-3 ${i < 2 ? "border-r border-[#f0f0f0]" : ""}`}
          >
            <div
              className={`text-[1.25rem] font-extrabold tracking-[-0.03em] leading-none font-jakarta ${
                s.teal ? "text-[#1e9579]" : "text-[#0a0a0a]"
              }`}
            >
              {s.v}
            </div>
            <div className="text-[0.62rem] text-black/40 mt-[3px] font-jakarta">
              {s.l}
            </div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="mb-1.5">
        <div className="font-semibold text-[0.65rem] text-black/35 tracking-[0.06em] uppercase mb-2.5 font-jakarta">
          Arrivals by Hour
        </div>
        <div className="flex gap-[5px] items-end h-[52px]">
          {bars.map((b, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className={`w-full rounded-t-[3px] min-h-[4px] ${
                  i === 2 ? "bg-[#1e9579]" : "bg-[#e8f5f1]"
                }`}
                style={{ height: `${b}%` }}
              />
              <span className="text-[0.5rem] text-black/30 font-jakarta">
                {barLabels[i]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
