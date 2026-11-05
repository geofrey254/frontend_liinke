import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { operationsHealth } from "./dashboardData";

export function OperationsHealthCard() {
  return (
    <div className="rounded-[24px] border border-black/10 bg-white p-5 shadow-sm md:p-6">
      <p className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-teal-700">Operations health</p>
      <h3 className="mt-2 text-xl font-bold">Ready for the next arrival</h3>
      <div className="mt-6 space-y-5">
        {operationsHealth.map(([label, detail, percent, color]) => (
          <div key={label}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{label}</span>
              <span className="text-xs text-black/45">{detail}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/5">
              <div className={`h-full rounded-full ${color}`} style={{ width: percent }} />
            </div>
          </div>
        ))}
      </div>
      <Link href="/reports" className="mt-7 flex items-center gap-2 text-sm font-semibold text-teal-700">
        See operational reports <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
