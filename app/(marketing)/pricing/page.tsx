import Link from "next/link";
import PricingSection from "@/components/layouts/productPage/PricingSection";
import { Label } from "@/components/layouts/productPage/Label";

export default function PricingPage() {
  return (
    <main className="bg-white">
      <section className="bg-neutral-950 pt-12 px-4 md:px-6 2xl:px-24">
        <div className="mx-auto pb-20">
          <div className="max-w-full">
            <div className="mb-6">
              <Label text="Pricing" />
            </div>

            <h1 className="text-[clamp(2.8rem,6vw,5rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-white mb-7">
              Straightforward pricing for the event teams that make things run
              smoothly ✳{" "}
            </h1>
            <p className="text-[1.05rem] leading-[1.75] text-white/42 mb-12 max-w-160">
              Start free, scale when your guest operations grow, and upgrade to
              enterprise only when you actually need it.
            </p>
            <div className="flex gap-2.5 flex-wrap">
              <Link
                href="/signup"
                className="bg-teal-600 hover:bg-teal-700 text-white px-9 py-3.25 rounded-full text-[0.95rem] font-semibold transition-colors"
              >
                Start free
              </Link>
              <Link
                href="#pricing"
                className="text-white border border-white/20 hover:border-white/50 px-9 py-3.25 rounded-full text-[0.95rem] font-semibold transition-colors"
              >
                Compare plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PricingSection />

      <section className="bg-neutral-950">
        <div className="mx-auto px-4 md:px-6 2xl:px-24 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 items-center">
            <div className="max-w-[600px]">
              <div className="mb-5">
                <Label text="Need Help" />
              </div>
              <h2 className="text-[clamp(2.4rem,5vw,4rem)] font-extrabold leading-[1.1] tracking-[-0.04em] text-white">
                Need a plan that fits your event program? ✳
              </h2>
            </div>
            <div>
              <p className="text-base leading-[1.75] text-white/42 mb-9">
                If your rollout needs custom onboarding, security controls, or a
                higher-volume agreement, the enterprise path can be adapted to
                your operation.
              </p>
              <div className="flex gap-3 flex-wrap">
                <Link
                  href="mailto:sales@liinke.io"
                  className="bg-teal-600 hover:bg-teal-700 text-white px-9 py-3.25 rounded-full text-[0.95rem] font-semibold transition-colors"
                >
                  Talk to sales
                </Link>
                <Link
                  href="/product"
                  className="text-white border border-white/20 hover:border-white/50 px-9 py-3.25 rounded-full text-[0.95rem] font-semibold transition-colors"
                >
                  View product
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
