import { events, recentActivity } from "@/data/events";

export default function CommandCenterMockup() {
  const bars = [20, 45, 88, 72, 54, 36, 18];

  return (
    <div className="border border-gray-200 rounded-[18px] overflow-hidden bg-white shadow-[0_20px_60px_rgba(0,0,0,0.1)]">
      {/* App top bar */}
      <div className="bg-[#fafafa] border-b border-[#f0f0f0] px-5 py-3 flex items-center justify-between">
        <div className="flex gap-1.5">
          {["#ff5f57", "#ffbd2e", "#28ca41"].map((c, i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: c }}
            />
          ))}
        </div>
        <span className="font-sans text-[0.72rem] font-semibold text-black/35">
          Liinke — Event Operations
        </span>
        <div className="w-20" />
      </div>

      <div className="grid grid-cols-[200px_1fr] h-[420px]">
        {/* Sidebar */}
        <div className="border-r border-[#f0f0f0] bg-[#fafafa] py-4">
          <div className="px-3.5 pb-3.5 font-sans text-[0.6rem] font-bold text-black/30 tracking-[0.1em] uppercase">
            Events
          </div>
          {events.map((ev, i) => (
            <div
              key={i}
              className={`px-3.5 py-2.5 cursor-pointer border-l-2 ${
                i === 0
                  ? "bg-teal-light border-teal"
                  : "bg-transparent border-transparent"
              }`}
            >
              <div
                className={`font-sans text-[0.75rem] font-semibold mb-0.5 leading-[1.3] ${
                  i === 0 ? "text-black" : "text-black/55"
                }`}
              >
                {ev.name}
              </div>
              <div className="flex justify-between items-center">
                <span className="font-sans text-[0.6rem] text-black/35">
                  {ev.date}
                </span>
                {ev.status === "live" && (
                  <div className="flex items-center gap-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-teal" />
                    <span className="font-sans text-[0.55rem] font-bold text-teal">
                      LIVE
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div className="px-3.5 pt-3.5 border-t border-[#f0f0f0] mt-3">
            {["Gates", "Accreditation", "Analytics", "Settings"].map((item) => (
              <div
                key={item}
                className="font-sans text-[0.72rem] font-medium text-black/40 py-2 cursor-pointer"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="p-5 overflow-y-auto">
          <div className="flex justify-between items-start mb-[18px]">
            <div>
              <div className="font-sans text-[1rem] font-bold text-black">
                TechSummit Global 2026
              </div>
              <div className="font-sans text-[0.7rem] text-black/40 mt-0.5">
                Jun 15–16 · Hong Kong Convention Centre
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-teal-light border border-teal-600 rounded-full px-3 py-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
              <span className="font-sans text-[0.62rem] font-bold text-teal-600 tracking-[0.06em]">
                LIVE
              </span>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-4 gap-2.5 mb-[18px]">
            {[
              { v: "1,247", l: "Checked In", c: "text-teal" },
              { v: "83%", l: "Occupancy", c: "text-black" },
              { v: "89", l: "VIP Arrivals", c: "text-black" },
              { v: "12", l: "No-Shows", c: "text-[#c0392b]" },
            ].map((s, i) => (
              <div
                key={i}
                className="bg-[#f8f8f8] border border-[#ebebeb] rounded-[10px] p-3"
              >
                <div
                  className={`font-sans text-[1.3rem] font-extrabold tracking-[-0.04em] leading-none ${s.c}`}
                >
                  {s.v}
                </div>
                <div className="font-sans text-[0.6rem] text-black/40 mt-0.5">
                  {s.l}
                </div>
              </div>
            ))}
          </div>

          {/* Chart + activity split */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#f8f8f8] border border-[#ebebeb] rounded-[10px] p-3.5">
              <div className="font-sans text-[0.62rem] font-semibold text-black/40 tracking-[0.06em] uppercase mb-2.5">
                Arrivals by Hour
              </div>
              <div className="flex gap-1.5 items-end h-[60px]">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-[2px] min-h-[4px]"
                    style={{
                      height: `${h}%`,
                      background: i === 2 ? "#1e9579" : "rgba(30,149,121,0.18)",
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="bg-[#f8f8f8] border border-[#ebebeb] rounded-[10px] p-3.5">
              <div className="font-sans text-[0.62rem] font-semibold text-black/40 tracking-[0.06em] uppercase mb-2.5">
                Recent Activity
              </div>
              {recentActivity.map((r, i) => (
                <div
                  key={i}
                  className={`flex justify-between items-center py-1.5 ${
                    i < recentActivity.length - 1
                      ? "border-b border-[#ebebeb]"
                      : ""
                  }`}
                >
                  <div>
                    <div className="font-sans text-[0.68rem] font-semibold text-black">
                      {r.name}
                    </div>
                    <div className="font-sans text-[0.58rem] text-teal-600 font-semibold">
                      {r.cat}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-sans text-[0.6rem] text-black/35">
                      Gate {r.gate}
                    </div>
                    <div className="font-sans text-[0.58rem] text-black/30">
                      {r.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
