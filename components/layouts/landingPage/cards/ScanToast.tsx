import { FiCheck } from "react-icons/fi";

export default function ScanToast() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#e8e8e8] bg-white/95 py-2.5 pl-2.5 pr-4 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1e9579] text-white">
        <FiCheck className="size-4" strokeWidth={3} aria-hidden="true" />
      </span>
      <div className="min-w-0 font-jakarta">
        <p className="text-[0.75rem] font-bold leading-tight text-[#0a0a0a]">
          Pass verified
        </p>
        <p className="truncate text-[0.65rem] leading-tight text-black/45">
          Amara Osei · VIP · Gate B
        </p>
      </div>
      <span className="ml-2 shrink-0 self-start pt-0.5 font-jakarta text-[0.58rem] text-black/30">
        now
      </span>
    </div>
  );
}
