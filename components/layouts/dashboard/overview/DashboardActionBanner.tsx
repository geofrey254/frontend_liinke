import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";

export function DashboardActionBanner() {
  return (
    <section className="flex flex-col justify-between gap-4 rounded-[24px] border border-teal-100 bg-teal-50/70 p-5 sm:flex-row sm:items-center md:px-6">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-white p-2.5 text-teal-700 shadow-sm"><Clock3 className="h-5 w-5" /></div>
        <div>
          <p className="text-sm font-bold text-teal-950">One quick thing before the next event</p>
          <p className="mt-1 text-sm text-teal-900/60">Invite your operations team so everyone can monitor arrivals.</p>
        </div>
      </div>
      <Link href="/team" className="inline-flex items-center gap-2 rounded-full bg-black px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/80">
        Invite team <ArrowUpRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
