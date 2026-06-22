// icons
import { FiCheck, FiMoreHorizontal } from "react-icons/fi";
import { RiRadioButtonLine } from "react-icons/ri";
import { BiRadioCircle } from "react-icons/bi";

// data
import { guests } from "@/data/events";

export default function GuestManagementMockup() {
  const statusInfo: Record<
    string,
    { label: string; color: string; Icon: React.ElementType }
  > = {
    sent: { label: "✓ Sent", color: "text-teal", Icon: FiCheck },
    opened: {
      label: "◉ Opened",
      color: "text-[#2a4a8a]",
      Icon: RiRadioButtonLine,
    },
    pending: { label: "○ Pending", color: "text-[#999]", Icon: BiRadioCircle },
  };

  return (
    <div className="border border-[#ebebeb] rounded-[18px] overflow-hidden bg-white shadow-[0_12px_40px_rgba(0,0,0,0.07)]">
      {/* Toolbar */}
      <div className="bg-[#f8f8f8] border-b border-[#ebebeb] px-5 py-3.5 flex justify-between items-center">
        <div>
          <div className="font-sans text-[0.875rem] font-bold text-black">
            Guest List
          </div>
          <div className="font-sans text-[0.65rem] text-black/40 mt-px">
            1,500 guests · 1,247 passes issued
          </div>
        </div>
        <div className="flex gap-2">
          <button className="font-sans text-[0.72rem] font-semibold text-teal-600 border border-teal-600/20 rounded-[6px] px-3.5 py-1.5 cursor-pointer bg-teal-light">
            Upload CSV
          </button>
          <button className="font-sans text-[0.72rem] font-semibold text-white border border-teal-600 rounded-[6px] px-3.5 py-1.5 cursor-pointer bg-teal-600">
            Generate Passes
          </button>
        </div>
      </div>

      {/* Upload progress bar */}
      <div className="px-5 py-2.5 bg-[#fffcf0] border-b border-[#f5ead0]">
        <div className="flex justify-between mb-1.5">
          <span className="font-sans text-[0.68rem] font-semibold text-[#a07820]">
            Generating passes... 1,247 / 1,500
          </span>
          <span className="font-sans text-[0.68rem] font-bold text-[#a07820]">
            83%
          </span>
        </div>
        <div className="h-1 bg-[#f5e4b0] rounded-[2px]">
          <div className="h-full w-[83%] bg-[#c09030] rounded-[2px]" />
        </div>
      </div>

      {/* Table header */}
      <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-5 py-2 bg-[#fafafa] border-b border-[#ebebeb]">
        {["Guest Name", "Category", "Pass Status", ""].map((h, i) => (
          <span
            key={i}
            className="font-sans text-[0.62rem] font-bold text-black/35 tracking-[0.07em] uppercase"
          >
            {h}
          </span>
        ))}
      </div>

      {/* Rows */}
      {guests.map((g, i) => (
        <div
          key={i}
          className={`grid grid-cols-[1fr_auto_auto_auto] gap-3 px-5 py-[11px] items-center ${
            i < guests.length - 1 ? "border-b border-[#f5f5f5]" : ""
          }`}
        >
          <div>
            <div className="font-sans text-[0.82rem] font-semibold text-black">
              {g.name}
            </div>
            <div className="font-sans text-[0.65rem] text-black/35">
              {g.email}
            </div>
          </div>
          <span className="font-sans text-[0.68rem] font-semibold text-teal-600 bg-teal-light border border-teal-600/20 rounded-[4px] px-2 py-0.5 whitespace-nowrap">
            {g.cat}
          </span>
          <span
            className={`font-sans text-[0.68rem] font-semibold whitespace-nowrap ${statusInfo[g.status].color}`}
          >
            {statusInfo[g.status].label}
          </span>
          <div className="w-7 h-7 rounded-[6px] bg-[#f8f8f8] border border-[#ebebeb] flex items-center justify-center cursor-pointer">
            <FiMoreHorizontal className="text-black/40 text-[0.6rem]" />
          </div>
        </div>
      ))}
    </div>
  );
}
