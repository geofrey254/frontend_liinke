import { MetricCard } from "./MetricCard";
import { CheckInActivityChart } from "./CheckInActivityChart";
import { LiveActivityCard } from "./LiveActivityCard";
import { UpcomingEventsCard } from "./UpcomingEventsCard";
import { OperationsHealthCard } from "./OperationsHealthCard";
import { DashboardActionBanner } from "./DashboardActionBanner";
import { dashboardMetrics } from "./dashboardData";

export default function DashboardOverview() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="mb-3 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-teal-700">Operations overview</p>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">Everything is moving.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-black/55">Monitor guest arrivals, keep your team aligned, and spot anything that needs attention before it becomes a problem.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm text-black/60 shadow-sm">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal-500" /></span>
          Live data · Updated just now
        </div>
      </section>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardMetrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <CheckInActivityChart />
        <LiveActivityCard />
      </section>
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <UpcomingEventsCard />
        <OperationsHealthCard />
      </section>
      <DashboardActionBanner />
    </div>
  );
}
