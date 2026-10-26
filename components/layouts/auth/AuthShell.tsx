import Link from "next/link";
import Image from "next/image";
import { FiCheckCircle } from "react-icons/fi";

const highlights = [
  "Create and distribute event passes at scale",
  "Manage guest access, accreditation, and entry rules",
  "Track check-ins and attendance across your events",
];

function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className="inline-flex w-fit items-center">
      <Image
        src="/logos/cropped.png"
        alt="Liinke Logo"
        width={500}
        height={500}
        priority
        className={`h-auto ${className}`}
      />
    </Link>
  );
}

export default function AuthShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex min-h-dvh bg-[#f8f8f8] px-4 py-8 sm:px-6 sm:py-12 lg:py-14 2xl:px-24">
      <div className="mx-auto my-auto grid w-full max-w-300 items-center gap-12 lg:grid-cols-[1fr_0.95fr] xl:gap-20">
        {/* Left: brand panel (desktop only) */}
        <section className="hidden flex-col gap-6 pr-4 lg:flex xl:pr-8">
          <Logo className="w-32" />

          <div className="max-w-140">
            <p className="mb-5 text-[0.72rem] font-bold uppercase tracking-widest text-teal-600">
              Event Access & Operations
            </p>

            <h1 className="mb-6 text-balance text-[clamp(2.6rem,4vw,4.6rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-black">
              Every guest. Every gate. Under control.
            </h1>

            <p className="mb-8 max-w-130 text-base leading-[1.75] text-black/55">
              Liinke brings guest management, secure event passes, and
              attendance tracking into one platform. Give your team the tools to
              coordinate access and run events with greater control, from
              invitation to check-in.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {highlights.map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3"
              >
                <FiCheckCircle className="mt-0.5 shrink-0 text-teal-600" />
                <span className="text-sm leading-[1.6] text-black/60">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Right: form card */}
        <section className="mx-auto flex w-full max-w-130 flex-col gap-6 sm:gap-8 lg:mx-0 lg:max-w-none lg:items-center">
          {/* Logo shows here when the brand panel is hidden */}
          <div className="flex justify-center lg:hidden">
            <Logo className="w-28 sm:w-32" />
          </div>

          <div className="w-full rounded-3xl border border-black/10 bg-white p-5 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.35)] sm:rounded-[28px] sm:p-8 lg:max-w-130">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
