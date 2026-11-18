import React from "react";

type Stat = { label: string; value: number };

export function AccessControlStats({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-gray-200 bg-white p-5"
        >
          <p className="text-3xl font-semibold text-black">{stat.value}</p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-gray-500">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}
