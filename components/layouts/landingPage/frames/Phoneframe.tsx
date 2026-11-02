import { BsQrCode } from "react-icons/bs";
import { FiCheck } from "react-icons/fi";

const corners = [
  "left-0 top-0 rounded-tl-lg border-l-2 border-t-2",
  "right-0 top-0 rounded-tr-lg border-r-2 border-t-2",
  "bottom-0 left-0 rounded-bl-lg border-b-2 border-l-2",
  "bottom-0 right-0 rounded-br-lg border-b-2 border-r-2",
];

export default function PhoneFrame() {
  return (
    <div className="w-full rounded-[1.6rem] bg-[#0a0a0a] p-[5px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)] sm:rounded-[2rem] sm:p-[6px]">
      <div className="relative flex aspect-[9/18.5] flex-col overflow-hidden rounded-[1.3rem] bg-white px-3 pb-3.5 pt-2 font-jakarta sm:rounded-[1.6rem]">
        {/* Dynamic island */}
        <span
          className="absolute left-1/2 top-1.5 h-3 w-1/4 -translate-x-1/2 rounded-full bg-[#0a0a0a]"
          aria-hidden="true"
        />

        {/* Status bar */}
        <div className="text-[0.55rem] font-semibold text-[#0a0a0a]">9:41</div>

        <div className="mt-3">
          <div className="text-[0.5rem] font-semibold uppercase tracking-[0.06em] text-black/35">
            Scanner · Gate B
          </div>
          <div className="text-[0.72rem] font-bold text-[#0a0a0a]">
            TechSummit 2026
          </div>
        </div>

        {/* Viewfinder */}
        <div className="relative mt-3 aspect-square rounded-2xl bg-[#f0faf7] p-3">
          {corners.map((c) => (
            <span
              key={c}
              className={`absolute size-5 border-[#1e9579] ${c}`}
              aria-hidden="true"
            />
          ))}
          <div className="flex size-full items-center justify-center">
            <BsQrCode className="size-1/2 text-black/70" aria-hidden="true" />
          </div>
          <span
            className="absolute inset-x-4 top-1/2 h-0.5 rounded-full bg-[#1e9579] shadow-[0_0_12px_#1e9579]"
            aria-hidden="true"
          />
        </div>

        {/* Result */}
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#1e9579]/20 bg-[#f0faf7] p-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#1e9579]">
            <FiCheck
              className="size-3 text-white"
              strokeWidth={3}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <div className="text-[0.62rem] font-bold leading-tight text-[#0a0a0a]">
              Access granted
            </div>
            <div className="truncate text-[0.52rem] leading-tight text-black/45">
              Amara Osei · VIP
            </div>
          </div>
        </div>

        {/* Footer stats */}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          {[
            ["1,247", "Checked in"],
            ["253", "Remaining"],
          ].map(([v, l]) => (
            <div
              key={l}
              className="rounded-xl border border-[#f0f0f0] px-2.5 py-2"
            >
              <div className="text-[0.8rem] font-extrabold leading-none tracking-[-0.03em] text-[#0a0a0a]">
                {v}
              </div>
              <div className="mt-1 text-[0.5rem] text-black/40">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
