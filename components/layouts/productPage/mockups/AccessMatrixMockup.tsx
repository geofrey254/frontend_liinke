// icons
import { FiCheck } from "react-icons/fi";

// data
import { roles, zones, matrix } from "@/data/events";

export default function AccessMatrixMockup() {
  return (
    <div className="border border-[#ebebeb] rounded-[18px] overflow-hidden bg-white shadow-[0_12px_40px_rgba(0,0,0,0.07)]">
      <div className="bg-[#f8f8f8] border-b border-[#ebebeb] px-5 py-3.5">
        <div className="font-sans text-[0.875rem] font-bold text-black">
          Zone Access Matrix
        </div>
        <div className="font-sans text-[0.65rem] text-black/40 mt-px">
          {roles.length} roles · {zones.length} zones · TechSummit 2026
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#fafafa]">
              <th className="px-4 py-2.5 text-left font-sans text-[0.62rem] font-bold text-black/35 tracking-[0.07em] uppercase border-b border-[#ebebeb]">
                Role
              </th>
              {zones.map((z) => (
                <th
                  key={z}
                  className="px-3 py-2.5 text-center font-sans text-[0.62rem] font-bold text-black/35 tracking-[0.07em] uppercase border-b border-[#ebebeb] whitespace-nowrap"
                >
                  {z}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((role, ri) => (
              <tr
                key={role}
                className={
                  ri < roles.length - 1 ? "border-b border-[#f5f5f5]" : ""
                }
              >
                <td className="px-4 py-[11px] font-sans text-[0.8rem] font-bold text-black">
                  {role}
                </td>
                {zones.map((zone) => {
                  const allowed = matrix[role]?.includes(zone);
                  return (
                    <td key={zone} className="px-3 py-[11px] text-center">
                      {allowed ? (
                        <div className="w-[22px] h-[22px] rounded-[6px] bg-teal-light border border-teal-600 inline-flex items-center justify-center">
                          <FiCheck className="text-teal-600 text-[0.65rem] font-extrabold" />
                        </div>
                      ) : (
                        <div className="w-[22px] h-[22px] rounded-[6px] bg-[#f5f5f5] inline-flex items-center justify-center">
                          <span className="text-black/20 text-[0.65rem]">
                            —
                          </span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 bg-[#f8f8f8] border-t border-[#ebebeb] flex gap-4 items-center">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-[4px] bg-teal-light border border-teal-600" />
          <span className="font-sans text-[0.65rem] text-black/50">
            Access granted
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-[4px] bg-[#f5f5f5] border border-[#ebebeb]" />
          <span className="font-sans text-[0.65rem] text-black/50">
            No access
          </span>
        </div>
      </div>
    </div>
  );
}
