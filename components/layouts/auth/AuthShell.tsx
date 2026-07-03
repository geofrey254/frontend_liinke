import Link from "next/link";
import Image from "next/image";
import { FiCheckCircle } from "react-icons/fi";

const highlights = [
  "Keep the public site separate from the app shell",
  "Add login, signup, and password reset flows here",
  "Reuse the same design language across onboarding screens",
];

export default function AuthShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="min-h-screen bg-[#f8f8f8] px-4 py-10 md:px-6 md:py-14 2xl:px-24">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[1fr_0.95fr]">
        <section className="hidden lg:flex flex-col gap-6 pr-8">
          <Link href="/" className="inline-flex items-center w-fit">
            <Image
              src="/logos/cropped.png"
              alt="Liinke Logo"
              width={500}
              height={500}
              className="w-32"
            />
          </Link>
          <div className="max-w-[560px]">
            <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-5">
              Liinke SaaS
            </p>
            <h1 className="text-[clamp(2.8rem,5vw,4.8rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-black mb-6">
              Secure guest operations for teams that need control.
            </h1>
            <p className="text-[1rem] leading-[1.75] text-black/55 mb-8 max-w-[520px]">
              This app shell is where authentication, onboarding, dashboards,
              billing, and team management live once you start building the SaaS
              side of Liinke.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {highlights.map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3"
              >
                <FiCheckCircle className="mt-0.5 text-teal-600" />
                <span className="text-sm leading-[1.6] text-black/60">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="w-full">
          <div className="mx-auto w-full max-w-[520px] rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.35)] md:p-8">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
