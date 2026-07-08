const events = [
  {
    name: "TechSummit Global 2026",
    date: "Jun 15–16 · Hong Kong",
    status: "live",
  },
  { name: "Northside Music Festival", date: "Jul 02–04 · Austin, TX" },
  { name: "Retail Innovators Expo", date: "Jul 10 · Chicago, IL" },
  { name: "Founders Dinner Series", date: "Jul 18 · London, UK" },
];

const recentActivity = [
  { name: "Amara Chen", cat: "VIP", gate: "A2", time: "2m ago" },
  { name: "David Osei", cat: "Speaker", gate: "B1", time: "4m ago" },
  { name: "Priya Nair", cat: "Attendee", gate: "A1", time: "6m ago" },
  { name: "Marco Silva", cat: "Press", gate: "C3", time: "9m ago" },
];

export default function CommandCenterMockup() {
  const bars = [20, 45, 88, 72, 54, 36, 18];

  return (
    <div className="border border-gray-200 rounded-[18px] overflow-hidden bg-white shadow-[0_20px_60px_rgba(0,0,0,0.1)] w-full">
      {/* App top bar */}
      <div className="bg-[#fafafa] border-b border-[#f0f0f0] px-4 sm:px-5 py-3 flex items-center justify-between">
        <div className="flex gap-1.5">
          {["#ff5f57", "#ffbd2e", "#28ca41"].map((c, i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: c }}
            />
          ))}
        </div>
        <span className="font-sans text-[0.65rem] sm:text-[0.72rem] font-semibold text-black/35 truncate px-2">
          Liinke — Event Operations
        </span>
        <div className="w-10 sm:w-20" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] md:h-105">
        {/* Sidebar */}
        <div className="border-b md:border-b-0 md:border-r border-[#f0f0f0] bg-[#fafafa] py-3 md:py-4">
          <div className="hidden md:block px-3.5 pb-3.5 font-sans text-[0.6rem] font-bold text-black/30 tracking-[0.1em] uppercase">
            Events
          </div>

          {/* Mobile: horizontal scroll of event chips. Desktop: vertical list */}
          <div className="flex md:block gap-2 overflow-x-auto px-3.5 md:px-0 pb-1 md:pb-0 no-scrollbar">
            {events.map((ev, i) => (
              <div
                key={i}
                className={`shrink-0 md:shrink md:w-auto min-w-[160px] md:min-w-0 px-3 md:px-3.5 py-2 md:py-2.5 rounded-lg md:rounded-none cursor-pointer border md:border-l-2 md:border-t-0 md:border-r-0 md:border-b-0 ${
                  i === 0
                    ? "bg-teal-light border-teal"
                    : "bg-white md:bg-transparent border-[#ebebeb] md:border-transparent"
                }`}
              >
                <div
                  className={`font-sans text-[0.72rem] md:text-[0.75rem] font-semibold mb-0.5 leading-[1.3] truncate ${
                    i === 0 ? "text-black" : "text-black/55"
                  }`}
                >
                  {ev.name}
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="font-sans text-[0.58rem] md:text-[0.6rem] text-black/35 truncate">
                    {ev.date}
                  </span>
                  {ev.status === "live" && (
                    <div className="flex items-center gap-0.5 shrink-0">
                      <div className="w-1.5 h-1.5 rounded-full bg-teal" />
                      <span className="font-sans text-[0.55rem] font-bold text-teal">
                        LIVE
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:flex flex-col px-3.5 pt-3.5 border-t border-[#f0f0f0] mt-3">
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
        <div className="p-4 sm:p-5 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-4.5">
            <div>
              <div className="font-sans text-[0.95rem] sm:text-[1rem] font-bold text-black">
                TechSummit Global 2026
              </div>
              <div className="font-sans text-[0.7rem] text-black/40 mt-0.5">
                Jun 15–16 · Hong Kong Convention Centre
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-teal-light border border-teal-600 rounded-full px-3 py-1.5 self-start">
              <div className="w-1.5 h-1.5 rounded-full bg-teal-600" />
              <span className="font-sans text-[0.62rem] font-bold text-teal-600 tracking-[0.06em]">
                LIVE
              </span>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4.5">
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
                  className={`font-sans text-[1.15rem] sm:text-[1.3rem] font-extrabold tracking-[-0.04em] leading-none ${s.c}`}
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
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
                  className={`flex justify-between items-center py-1.5 gap-2 ${
                    i < recentActivity.length - 1
                      ? "border-b border-[#ebebeb]"
                      : ""
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-sans text-[0.68rem] font-semibold text-black truncate">
                      {r.name}
                    </div>
                    <div className="font-sans text-[0.58rem] text-teal-600 font-semibold">
                      {r.cat}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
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
