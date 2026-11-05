import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { recentScans } from "@/data/events";

export function LiveActivityCard() {
  return (
    <div className="rounded-[24px] bg-black p-6 text-white shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-teal-400">
            Live activity
          </p>
          <h3 className="mt-2 text-xl font-bold">Right now</h3>
        </div>
        <span className="rounded-full bg-teal-400/15 px-2.5 py-1 text-xs font-bold text-teal-300">
          Live
        </span>
      </div>
      <div className="mt-6 space-y-4">
        {recentScans.slice(0, 4).map((scan) => (
          <div key={`${scan.name}-${scan.time}`} className="flex gap-3">
            <div className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${scan.ok ? "bg-teal-400/15 text-teal-300" : "bg-red-400/15 text-red-300"}`}>
              {scan.ok ? <CheckCircle2 className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{scan.name}</p>
              <p className="mt-0.5 text-xs text-white/45">{scan.cat} · {scan.time}</p>
            </div>
            <span className="text-xs text-white/35">Gate A</span>
          </div>
        ))}
      </div>
      <Link href="/check-in" className="mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-sm font-semibold text-teal-300">
        Open check-in monitor
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
