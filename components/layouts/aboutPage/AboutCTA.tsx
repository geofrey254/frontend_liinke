import Link from "next/link";

export default function AboutCTA({ logo }: { logo: string }) {
  return (
    <section className="bg-[#0a0a0a] px-4 md:px-6 2xl:px-24">
      <div className="mx-auto px-7 py-[120px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[80px] lg:gap-[80px] gap-y-10 items-center">
          <div>
            <div className="mb-5">
              <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.72rem] font-[700] text-[#1e9579] tracking-[0.1em] uppercase">
                Get Started
              </span>
            </div>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.4rem,5vw,4rem)] font-[800] leading-[1.1] tracking-[-0.035em] text-white">
              Ready to fix your event access? ✳
            </h2>
          </div>
          <div>
            <p className="font-['Plus_Jakarta_Sans',sans-serif] text-[1rem] leading-[1.7] text-white/45 mb-9">
              Talk to our team. We{"'"}ll show you exactly how Liinke replaces
              what you{"'"}re currently using — and what happens to your
              operations when it does.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link
                href="/"
                className="font-['Plus_Jakarta_Sans',sans-serif] bg-[#1e9579] hover:bg-[#197e65] text-white py-3.5 px-9 rounded-full text-[0.95rem] font-[600] transition-colors duration-150 no-underline"
              >
                See the product
              </Link>
              <Link
                href="mailto:hello@liinke.io"
                className="font-['Plus_Jakarta_Sans',sans-serif] text-white border border-white/20 hover:border-white/50 py-3.5 px-9 rounded-full text-[0.95rem] font-[600] transition-colors duration-150 no-underline"
              >
                Email us directly
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
