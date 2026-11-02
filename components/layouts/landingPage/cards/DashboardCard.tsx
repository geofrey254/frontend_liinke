import { FiLock, FiTrendingUp } from "react-icons/fi";

const hours = ["8A", "9A", "10A", "11A", "12P", "1P", "2P"];
const values = [28, 55, 90, 72, 48, 35, 20];
const PEAK = 2;

const stats = [
  { v: "1,247", l: "Checked In", d: "+12%", teal: true },
  { v: "89", l: "VIP Arrivals", d: "+5", teal: false },
  { v: "83%", l: "Occupancy", d: "of 1,500", teal: false },
];

const gates = [
  { name: "Gate A", pct: 82 },
  { name: "Gate B", pct: 64 },
  { name: "Gate C", pct: 41 },
];

// smooth area chart geometry
const W = 320;
const H = 120;
const step = W / (values.length - 1);
const pts = values.map((v, i) => [i * step, H - (v / 100) * (H - 16) - 4]);
const line = pts.reduce((d, [x, y], i) => {
  if (i === 0) return `M ${x} ${y}`;
  const [px, py] = pts[i - 1];
  const cx = (px + x) / 2;
  return `${d} C ${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
}, "");
const area = `${line} L ${W} ${H} L 0 ${H} Z`;
const peakLeft = ((PEAK * step) / W) * 100;
const peakTop = (pts[PEAK][1] / H) * 100;

/** Screen content for the laptop mockup (fills its parent, no outer card styling). */
export default function DashboardCard() {
  return (
    <div className="w-full bg-white">
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b border-[#f0f0f0] bg-[#fafafa] px-3 py-2 sm:px-4 sm:py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-black/10 sm:size-2.5" />
          <span className="size-2 rounded-full bg-black/10 sm:size-2.5" />
          <span className="size-2 rounded-full bg-black/10 sm:size-2.5" />
        </div>
        <div className="mx-auto flex min-w-0 max-w-[17rem] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#eee] bg-white px-2.5 py-1 font-jakarta text-[0.6rem] text-black/45 sm:text-[0.65rem]">
          <FiLock className="size-2.5 shrink-0" aria-hidden="true" />
          <span className="truncate">app.liinke.com/techsummit-2026</span>
        </div>
        <div className="hidden w-[42px] sm:block" aria-hidden="true" />
      </div>

      <div className="px-4 py-4 sm:px-6 sm:py-6">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3 sm:mb-5">
          <div className="min-w-0">
            <div className="mb-0.5 font-jakarta text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-black/35 sm:text-[0.68rem]">
              Event Dashboard
            </div>
            <div className="truncate font-jakarta text-[0.85rem] font-bold text-[#0a0a0a] sm:text-[0.95rem]">
              TechSummit Global 2026
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#1e9579]/20 bg-[#f0faf7] px-2.5 py-1">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full rounded-full bg-[#1e9579] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[#1e9579]" />
            </span>
            <span className="font-jakarta text-[0.6rem] font-bold tracking-[0.06em] text-[#1e9579]">
              LIVE
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-5 grid grid-cols-3 overflow-hidden rounded-xl border border-[#f0f0f0] sm:mb-6">
          {stats.map((s, i) => (
            <div
              key={s.l}
              className={`px-3 py-3 sm:px-4 ${i < 2 ? "border-r border-[#f0f0f0]" : ""}`}
            >
              <div
                className={`font-jakarta text-[1.05rem] font-extrabold leading-none tracking-[-0.03em] sm:text-[1.4rem] ${
                  s.teal ? "text-[#1e9579]" : "text-[#0a0a0a]"
                }`}
              >
                {s.v}
              </div>
              <div className="mt-1 font-jakarta text-[0.6rem] text-black/40 sm:text-[0.65rem]">
                {s.l}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1 font-jakarta text-[0.58rem] font-semibold text-[#1e9579]">
                {s.teal && (
                  <FiTrendingUp className="size-2.5" aria-hidden="true" />
                )}
                {s.d}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-[1.7fr_1fr] md:gap-8">
          {/* Area chart */}
          <div>
            <div className="mb-2 flex items-center justify-between font-jakarta">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-black/35">
                Arrivals by Hour
              </span>
              <span className="text-[0.6rem] text-black/30">Today</span>
            </div>

            <div className="relative mt-9 h-28 sm:h-32 md:h-40">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 size-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="arrivalsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e9579" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#1e9579" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0.25, 0.5, 0.75].map((g) => (
                  <line
                    key={g}
                    x1="0"
                    x2={W}
                    y1={H * g}
                    y2={H * g}
                    stroke="#f0f0f0"
                    strokeDasharray="3 4"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <path d={area} fill="url(#arrivalsFill)" />
                <path
                  d={line}
                  fill="none"
                  stroke="#1e9579"
                  strokeWidth="2"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <div
                className="absolute"
                style={{ left: `${peakLeft}%`, top: `${peakTop}%` }}
              >
                <span className="absolute left-0 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#1e9579] ring-4 ring-[#1e9579]/15" />
                <span className="absolute bottom-3 left-0 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#0a0a0a] px-2 py-1 font-jakarta text-[0.6rem] font-semibold text-white">
                  10A · 342 arrivals
                </span>
              </div>
            </div>

            <div className="mt-2 flex justify-between font-jakarta text-[0.58rem] text-black/30">
              {hours.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
          </div>

          {/* Gate throughput */}
          <div className="md:pt-6">
            <div className="mb-3 flex items-center justify-between font-jakarta">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-black/35">
                Gate Throughput
              </span>
              <span className="text-[0.6rem] text-black/30">1,247 / 1,500</span>
            </div>
            <div className="space-y-3">
              {gates.map((g) => (
                <div key={g.name} className="flex items-center gap-3">
                  <span className="w-11 shrink-0 font-jakarta text-[0.65rem] font-medium text-black/50">
                    {g.name}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e8f5f1]">
                    <div
                      className="h-full rounded-full bg-[#1e9579]"
                      style={{ width: `${g.pct}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right font-jakarta text-[0.62rem] font-bold text-[#0a0a0a]">
                    {g.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
