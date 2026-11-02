import { FiCheck } from "react-icons/fi";

const checkins = [
  { name: "James Maina", cat: "Delegate", gate: "Gate A", time: "Just now" },
  { name: "Amara Osei", cat: "VIP", gate: "Gate B", time: "1m ago" },
  { name: "Ivy Lynn", cat: "Media", gate: "Gate A", time: "2m ago" },
  { name: "June Atieno", cat: "Speaker", gate: "Gate C", time: "4m ago" },
];

export default function CheckInsCard() {
  return (
    <div className="w-full rounded-2xl border border-[#e8e8e8] bg-white px-4 py-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.08)] sm:px-[18px]">
      <div className="mb-2 flex items-center justify-between font-jakarta">
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-black/35">
          Recent Check-Ins
        </span>
        <span className="flex items-center gap-1 text-[0.6rem] font-semibold text-[#1e9579]">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full rounded-full bg-[#1e9579] opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-1.5 rounded-full bg-[#1e9579]" />
          </span>
          Live
        </span>
      </div>

      <ul>
        {checkins.map((c, i) => (
          <li
            key={c.name}
            className={`flex items-center justify-between gap-3 py-2 ${
              i < checkins.length - 1 ? "border-b border-[#f5f5f5]" : ""
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f0faf7]">
                <span className="font-jakarta text-[0.62rem] font-bold text-[#1e9579]">
                  {c.name[0]}
                </span>
              </div>
              <div className="min-w-0">
                <div className="truncate font-jakarta text-[0.78rem] font-semibold leading-tight text-[#0a0a0a]">
                  {c.name}
                </div>
                <div className="font-jakarta text-[0.6rem] leading-tight text-black/35">
                  {c.gate} · {c.time}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 font-jakarta text-[0.6rem] font-semibold ${
                  c.cat === "VIP"
                    ? "bg-[#1e9579] text-white"
                    : "bg-[#f0faf7] text-[#1e9579]"
                }`}
              >
                {c.cat}
              </span>
              <span className="flex size-4 items-center justify-center rounded-full bg-[#1e9579]">
                <FiCheck
                  className="size-2.5 text-white"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
