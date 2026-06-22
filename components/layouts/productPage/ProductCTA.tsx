import Link from "next/link";
import { Label } from "./Label";

export default function ProductCTA() {
  return (
    <section className="bg-black">
      <div className="max-w-[1200px] mx-auto px-7 py-[120px]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[80px] items-center">
          <div>
            <div className="mb-5">
              <Label text="Get Started" />
            </div>
            <h2 className="font-sans text-[clamp(2.4rem,5vw,4.2rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-white">
              Your next event runs on Liinke ✳
            </h2>
          </div>
          <div>
            <p className="font-sans text-[1rem] leading-[1.75] text-white/40 mb-9">
              Set up your first event in under 30 minutes. No contracts, no
              setup fees. Cancel anytime. Our team is available to walk you
              through the platform if you need it.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link
                href="/"
                className="font-sans bg-teal-600 text-white px-9 py-[14px] rounded-full text-[0.95rem] no-underline font-semibold transition-colors duration-150 hover:bg-[#197e65]"
              >
                Start for free
              </Link>
              <a
                href="mailto:hello@liinke.io"
                className="font-sans text-white border border-white/20 px-9 py-[14px] rounded-full text-[0.95rem] no-underline font-semibold transition-colors duration-150 hover:border-white/50"
              >
                Book a walkthrough
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
