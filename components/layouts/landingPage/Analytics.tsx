import { headingFont } from "@/fonts/fonts";
import Image from "next/image";

const TRACK_ITEMS = [
  "Live attendee counts",
  "Occupancy rates",
  "Entry trends",
  "Multi-gate performance",
  "VIP arrivals",
  "Crowd movement insights",
  "Attendance reports",
];

export function Analytics() {
  return (
    <section className="bg-white py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
      <div className="mx-auto grid w-full max-w-[90rem] grid-cols-1 items-center gap-10 sm:gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 xl:gap-16">
        {/* Right: dashboard mock */}
        <div className="relative isolate min-w-0 w-full">
          {/* Background blobs */}
          <div className="absolute -top-16 -right-10 -z-10 h-72 w-72 rounded-full bg-teal-600 blur-[100px]" />

          <div className="absolute -bottom-16 -left-10 -z-10 h-80 w-80 rounded-full bg-teal-400/40 blur-[110px]" />

          <div className="absolute top-1/3 left-1/3 -z-10 h-64 w-64 rounded-full bg-emerald-300/30 blur-[100px]" />

          {/* Dashboard image */}
          <Image
            src="/illustrations/screen.png"
            alt="Liinke event operations dashboard displayed on a laptop"
            width={2907}
            height={2407}
            sizes="(min-width: 1280px) 55vw, (min-width: 1024px) 50vw, 100vw"
            className="relative z-10 block h-auto w-full"
          />
          <div className="absolute bottom-[4%] right-[4%] z-20 w-[clamp(6rem,11vw,10rem)] drop-shadow-[0_20px_40px_rgba(0,0,0,0.35)]">
            <Image
              src="/illustrations/phone.png"
              alt="Liinke event dashboard displayed on a smartphone"
              width={1487}
              height={2889}
              sizes="(min-width: 1280px) 160px, (min-width: 768px) 140px, 30vw"
              className="block h-auto w-full"
            />
          </div>
        </div>

        {/* Left */}
        <div className="min-w-0">
          <h2
            className={`${headingFont.className} mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-black md:text-6xl 2xl:text-7xl`}
          >
            Attendance data as operational intelligence
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/55">
            Move from reactive event management to informed decision-making.
            Know exactly what{"'"}s happening as it happens.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:max-w-md min-[420px]:grid-cols-2">
            <div className="rounded-xl bg-surface px-5 py-4">
              <p className="text-2xl font-extrabold text-teal-600">32K+</p>
              <p className="mt-1 text-[12px] text-ink/45">
                Data points captured per large event
              </p>
            </div>
            <div className="rounded-xl bg-surface px-5 py-4">
              <p className="text-2xl font-extrabold text-teal-600">24K+</p>
              <p className="mt-1 text-[12px] text-ink/45">
                Organizations benefit from live analytics
              </p>
            </div>
          </div>

          <p className="mt-9 text-[11px] font-bold uppercase tracking-wide text-ink/40">
            Track In Real Time
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TRACK_ITEMS.map((t) => (
              <li
                key={t}
                className="flex items-center gap-2 text-[14px] text-ink/65"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
