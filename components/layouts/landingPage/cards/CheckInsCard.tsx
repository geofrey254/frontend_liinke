import { FiCheckCircle } from "react-icons/fi";

const checkins = [
  { name: "James Maina", cat: "Delegate" },
  { name: "Amara Osei", cat: "VIP" },
  { name: "Ivy Lynn", cat: "Media" },
  { name: "June Atieno", cat: "Speaker" },
];

export default function CheckInsCard() {
  return (
    <div className="bg-white border border-[#e8e8e8] rounded-2xl px-[18px] py-4 shadow-[0_8px_32px_rgba(0,0,0,0.08)] w-full">
      <div className="font-semibold text-[0.7rem] text-black/35 tracking-[0.06em] uppercase mb-3 font-jakarta">
        Recent Check-Ins
      </div>
      {checkins.map((c, i) => (
        <div
          key={i}
          className={`flex justify-between items-center py-2 ${
            i < checkins.length - 1 ? "border-b border-[#f5f5f5]" : ""
          }`}
        >
          <div className="flex items-center gap-2">
            <div className="w-[26px] h-[26px] rounded-full bg-[#f0faf7] flex items-center justify-center shrink-0">
              <span className="text-[0.6rem] font-bold text-[#1e9579] font-jakarta">
                {c.name[0]}
              </span>
            </div>
            <span className="text-[0.78rem] font-semibold text-[#0a0a0a] font-jakarta">
              {c.name}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[0.65rem] text-[#1e9579] font-semibold font-jakarta">
              {c.cat}
            </span>
            <div className="w-4 h-4 rounded-full bg-[#1e9579] flex items-center justify-center">
              <FiCheckCircle
                className="text-white w-2.5 h-2.5"
                strokeWidth={3}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
