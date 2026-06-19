const TRACK_ITEMS = [
  "Live attendee counts",
  "Occupancy rates",
  "Entry trends",
  "Multi-gate performance",
  "VIP arrivals",
  "Crowd movement insights",
  "Attendance reports",
];

const GATES = [
  { label: "Gate A — Main Entrance", pct: 92 },
  { label: "Gate B — North Wing", pct: 67 },
  { label: "Gate C — VIP Entry", pct: 88 },
  { label: "Gate D — Media Access", pct: 45 },
];

const ATTENDEES = [
  {
    name: "Dr. Sarah Chen",
    category: "Delegate",
    gate: "Gate A",
    time: "10:24 AM",
  },
  { name: "Amara Osei", category: "VIP", gate: "Gate A", time: "10:21 AM" },
  { name: "James Liu", category: "Media", gate: "Gate B", time: "10:18 AM" },
  { name: "Priya Nair", category: "Speaker", gate: "Gate A", time: "10:15 AM" },
  { name: "Ahmad Karimi", category: "Staff", gate: "Gate C", time: "10:11 AM" },
];

export function Analytics() {
  return (
    <section className="bg-white py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
      <div className="container-px mx-auto grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-16">
        {/* Left */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
            Analytics
          </p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
            Attendance data as operational intelligence
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/55">
            Move from reactive event management to informed decision-making.
            Know exactly what{"'"}s happening as it happens.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:max-w-md">
            <div className="rounded-xl bg-surface px-5 py-4">
              <p className="text-2xl font-extrabold text-teal-600">32K+</p>
              <p className="mt-1 text-[12px] text-ink/45">
                Data points captured per large event
              </p>
            </div>
            <div className="rounded-xl bg-surface px-5 py-4">
              <p className="text-2xl font-extrabold text-teal-600">24K+</p>
              <p className="mt-1 text-[12px] text-ink/45">
                Organizations benefit from live analytics
              </p>
            </div>
          </div>

          <p className="mt-9 text-[11px] font-bold uppercase tracking-wide text-ink/40">
            Track In Real Time
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TRACK_ITEMS.map((t) => (
              <li
                key={t}
                className="flex items-center gap-2 text-[14px] text-ink/65"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: dashboard mock */}
        <div className="rounded-2xl border border-line-soft bg-white p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.1)] sm:p-7">
          <div className="flex items-center justify-between border-b border-line-soft pb-4">
            <div>
              <p className="text-[15px] font-bold text-ink">Event Dashboard</p>
              <p className="text-[12px] text-ink/40">TechSummit Global 2026</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              Live
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4 border-b border-line-soft py-5">
            <div>
              <p className="text-xl font-extrabold text-teal-600">1,247</p>
              <p className="mt-0.5 text-[11px] text-ink/40">Checked In</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink">89</p>
              <p className="mt-0.5 text-[11px] text-ink/40">VIP Arrivals</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink">83%</p>
              <p className="mt-0.5 text-[11px] text-ink/40">Occupancy</p>
            </div>
          </div>

          <div className="border-b border-line-soft py-5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink/40">
              Gate Performance
            </p>
            <div className="mt-4 flex flex-col gap-3.5">
              {GATES.map((g) => (
                <div key={g.label}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-ink/80">{g.label}</span>
                    <span className="font-semibold text-teal-600">
                      {g.pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line-soft">
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{ width: `${g.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="py-5">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-ink/40">
              <span>Attendee</span>
              <div className="flex gap-6">
                <span>Category</span>
                <span>Time</span>
              </div>
            </div>
            <ul className="mt-3 flex flex-col gap-2.5">
              {ATTENDEES.map((a) => (
                <li
                  key={a.name}
                  className="flex items-center justify-between text-[13px]"
                >
                  <span className="font-semibold text-ink">{a.name}</span>
                  <div className="flex items-center gap-4 text-ink/45">
                    <span className="font-medium text-teal-600">
                      {a.category}
                    </span>
                    <span className="hidden sm:inline">{a.gate}</span>
                    <span>{a.time}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-line-soft pt-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-ink/45">1,247 of 1,500 checked in</span>
              <span className="font-bold text-teal-600">83%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line-soft">
              <div className="h-full w-[83%] rounded-full bg-teal-600" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
