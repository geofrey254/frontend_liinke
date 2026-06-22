import { Category, StatItem } from "@/types/industries";

export default function EventMockup({
  title,
  subtitle,
  categories,
  stats,
  accent = "#0d9488", // teal-600
}: {
  title: string;
  subtitle: string;
  categories: Category[];
  stats: StatItem[];
  accent?: string;
}) {
  const max = Math.max(...categories.map((c) => c.count));

  return (
    <div className="border border-neutral-200 rounded-[18px] overflow-hidden bg-white shadow-[0_12px_40px_rgba(0,0,0,0.07)]">
      {/* Header */}
      <div className="px-5 pt-4 pb-3.5" style={{ background: accent }}>
        <div className="text-[0.62rem] font-bold text-white/65 tracking-[0.08em] uppercase mb-0.5">
          {subtitle}
        </div>
        <div className="text-base font-extrabold text-white">{title}</div>
      </div>

      {/* Stats row */}
      <div
        className="grid border-b border-neutral-200"
        style={{ gridTemplateColumns: `repeat(${stats.length}, 1fr)` }}
      >
        {stats.map((s, i) => (
          <div
            key={i}
            className={`px-4 py-3 ${i < stats.length - 1 ? "border-r border-neutral-200" : ""}`}
          >
            <div
              className="text-[1.3rem] font-extrabold tracking-[-0.04em] leading-none"
              style={{ color: i === 0 ? accent : undefined }}
            >
              {s.v}
            </div>
            <div className="text-[0.6rem] text-neutral-950/40 mt-0.5">
              {s.l}
            </div>
          </div>
        ))}
      </div>

      {/* Categories */}
      <div className="px-[18px] py-4">
        <div className="text-[0.62rem] font-bold text-neutral-950/35 tracking-[0.08em] uppercase mb-3">
          Attendee Categories
        </div>
        <div className="flex flex-col">
          {categories.map((cat, i) => {
            const pct = Math.round((cat.count / max) * 100);
            return (
              <div
                key={i}
                className={`py-2.5 ${i < categories.length - 1 ? "border-b border-neutral-100" : ""}`}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: cat.color }}
                    />
                    <span className="text-[0.8rem] font-semibold text-neutral-950">
                      {cat.name}
                    </span>
                  </div>
                  <span className="text-[0.75rem] font-bold text-neutral-950/45">
                    {cat.count.toLocaleString()}
                  </span>
                </div>
                <div className="h-[3px] bg-neutral-100 rounded-full">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: cat.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status bar */}
      <div className="px-[18px] py-3 bg-neutral-50 border-t border-neutral-200 flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: accent }}
          />
          <span
            className="text-[0.65rem] font-semibold"
            style={{ color: accent }}
          >
            LIVE
          </span>
        </div>
        <span className="text-[0.65rem] text-neutral-950/40">
          All gates operational · Offline mode ready
        </span>
      </div>
    </div>
  );
}
