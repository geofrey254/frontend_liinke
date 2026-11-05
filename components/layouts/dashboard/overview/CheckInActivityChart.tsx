import { weekBars, weekDays } from "@/data/events";

const chartPoints = weekBars
  .map((value, index) => `${index * 16.66 + 2},${100 - value}`)
  .join(" ");

export function CheckInActivityChart() {
  return (
    <div className="rounded-[24px] border border-black/10 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-teal-700">
            Check-in activity
          </p>
          <div className="mt-2 flex items-baseline gap-3">
            <h3 className="text-3xl font-extrabold tracking-[-0.05em]">1,248</h3>
            <span className="text-sm font-semibold text-teal-700">
              +18.4% this week
            </span>
          </div>
          <p className="mt-1 text-sm text-black/45">
            Guest check-ins across all active events
          </p>
        </div>
        <select
          aria-label="Check-in activity period"
          defaultValue="7"
          className="rounded-full border border-black/10 bg-[#f8f8f8] px-4 py-2 text-sm font-medium text-black/65 outline-none"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </select>
      </div>

      <div className="mt-8">
        <div className="relative h-56">
          <div className="absolute inset-0 flex flex-col justify-between text-xs text-black/30">
            {[1000, 750, 500, 250, 0].map((value) => (
              <div key={value} className="flex items-center gap-3">
                <span className="w-8 text-right">{value}</span>
                <span className="h-px flex-1 border-t border-dashed border-black/10" />
              </div>
            ))}
          </div>
          <svg
            viewBox="0 0 102 100"
            preserveAspectRatio="none"
            className="absolute inset-x-11 top-1 h-[calc(100%-24px)] w-[calc(100%-44px)] overflow-visible"
            role="img"
            aria-label="Check-in activity trend for the last seven days"
          >
            <defs>
              <linearGradient id="activity-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#0d9488" stopOpacity=".24" />
                <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={`2,100 ${chartPoints} 102,100`} fill="url(#activity-fill)" />
            <polyline
              points={chartPoints}
              fill="none"
              stroke="#0d9488"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            {weekBars.map((value, index) => (
              <circle
                key={weekDays[index]}
                cx={index * 16.66 + 2}
                cy={100 - value}
                r="2.2"
                fill="white"
                stroke="#0d9488"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </div>
        <div className="ml-11 mt-2 flex justify-between text-xs font-medium text-black/40">
          {weekDays.map((day) => <span key={day}>{day}</span>)}
        </div>
      </div>
    </div>
  );
}
