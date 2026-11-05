import type { dashboardMetrics } from "./dashboardData";

type Metric = (typeof dashboardMetrics)[number];

export function MetricCard({
  label,
  value,
  change,
  description,
  icon: Icon,
  tone,
}: Metric) {
  return (
    <div className="rounded-[24px] border border-black/10 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-black/50">{label}</p>
        <span className={`rounded-xl p-2.5 ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-5 flex items-end justify-between gap-2">
        <p className="text-3xl font-extrabold tracking-[-0.05em] text-black">
          {value}
        </p>
        <span className="mb-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700">
          {change}
        </span>
      </div>
      <p className="mt-2 text-xs text-black/45">{description}</p>
    </div>
  );
}
