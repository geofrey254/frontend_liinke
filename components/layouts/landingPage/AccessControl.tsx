import Link from "next/link";
import { headingFont } from "@/fonts/fonts";

const ACCESS_LEVELS = [
  { role: "VIPs", scope: "Full venue access" },
  { role: "Speakers", scope: "Stage + green room" },
  { role: "Delegates", scope: "Main hall + sessions" },
  { role: "Staff", scope: "Operational areas" },
  { role: "Vendors", scope: "Vendor zones only" },
  { role: "Media Teams", scope: "Press room + floor" },
  { role: "Security Personnel", scope: "All zones" },
];

const ZONES = [
  "Main Halls",
  "VIP Lounges",
  "Media Rooms",
  "Backstage Areas",
  "Restricted Zones",
  "Parking Facilities",
];

export function AccessControl() {
  return (
    <section className="bg-gray-100 py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
      <div className="container-px mx-auto px-4 md:px-6 2xl:px-24 grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-16">
        {/* Left */}
        <div>
          <h2
            className={`${headingFont.className} mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink md:text-6xl 2xl:text-7xl`}
          >
            Beyond invitations. Built for access governance.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/55">
            Not every guest should have access everywhere. Define access levels
            and venue zones so each attendee can only enter authorized areas.
          </p>
          <Link
            href="#access"
            className="text-teal-600 hover:text-teal-700 rounded-3xl border border-teal-600 bg-transparent px-6 py-3 text-sm font-semibold transition-colors duration-200 mt-8 inline-block"
          >
            Explore access features →
          </Link>
        </div>

        {/* Right: two cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-black bg-white p-6">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink/40">
              Manage Access For
            </p>
            <ul className="mt-4 flex flex-col gap-3.5">
              {ACCESS_LEVELS.map((a) => (
                <li
                  key={a.role}
                  className="flex items-baseline justify-between gap-2 border-b border-line-soft pb-3 last:border-0 last:pb-0"
                >
                  <span className="text-[14px] font-semibold text-ink">
                    {a.role}
                  </span>
                  <span className="text-right text-[12px] text-ink/35">
                    {a.scope}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-teal-700 bg-teal-50 p-6">
            <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700/70">
              Control Entry To
            </p>
            <ul className="mt-4 flex flex-col gap-3.5">
              {ZONES.map((z) => (
                <li
                  key={z}
                  className="flex items-center gap-2.5 border-b border-line-soft pb-3"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                  <span className="text-[14px] font-semibold text-ink">
                    {z}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
