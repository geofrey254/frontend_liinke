import { HiOutlineX } from "react-icons/hi";
import { FaStarOfLife } from "react-icons/fa";

const PROBLEMS = [
  "Long check-in queues that erode guest experience",
  "Duplicate or unauthorized entries creating security gaps",
  "Poor attendance visibility leaving organizers uninformed",
  "Administrative overhead consuming staff time and budget",
  "Limited event intelligence — just spreadsheets after the fact",
];

export function Problem() {
  return (
    <section className="border-t border-line-soft bg-white py-20 sm:py-24">
      <div className="px-4 md:px-6 2xl:px-24 mx-auto grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
        {/* Left */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
            The Problem
          </p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
            Provide secure, organized events at all times.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/55">
            Most organizations still rely on spreadsheets, manual guest lists,
            and disconnected tools. The result is a cascade of operational
            failures on event day.
          </p>

          <div className="mt-10 flex flex-wrap gap-10">
            <div>
              <div className="flex items-center gap-2">
                <FaStarOfLife className="text-teal-600" />
                <span className="text-3xl font-extrabold text-ink">98%</span>
              </div>
              <p className="mt-2 max-w-40 text-[13px] leading-snug text-ink/45">
                Reduction in check-in time reported by organizations using
                Liinke
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <FaStarOfLife className="text-teal-600" />
                <span className="text-3xl font-extrabold text-ink">50K+</span>
              </div>
              <p className="mt-2 max-w-40 text-[13px] leading-snug text-ink/45">
                Maximum attendees managed on a single Liinke deployment
              </p>
            </div>
          </div>
        </div>

        {/* Right */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink/40">
            The Result Without Liinke
          </p>

          <ul className="mt-5 flex flex-col gap-3">
            {PROBLEMS.map((p) => (
              <li
                key={p}
                className="flex items-center gap-3 rounded-xl bg-surface px-5 py-4"
              >
                <HiOutlineX className="shrink-0 text-red-400" size={16} />
                <span className="text-[14px] text-ink/70">{p}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50 px-5 py-4">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Liinke Replaces All Of This
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/80">
              One centralized platform for guest access, accreditation,
              attendance tracking, and event operations.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
