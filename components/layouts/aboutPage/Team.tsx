import { team } from "@/data/about";

export default function TeamSection() {
  return (
    <section className="bg-teal-600 px-4 md:px-6 2xl:px-24 py-20">
      <div className="mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end mb-14">
          <div>
            <div className="mb-4">
              <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.72rem] font-[700] text-white/60 tracking-[0.1em] uppercase">
                The Team
              </span>
            </div>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.9rem,3.5vw,2.8rem)] font-[800] leading-[1.15] tracking-[-0.025em] text-white">
              Built by people who{"'"}ve been at the gate.
            </h2>
          </div>
          <p className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.95rem] leading-[1.7] text-white/60 max-w-[380px] justify-self-start">
            Every person on this team has experienced the problem Liinke solves
            — in operations, engineering, or on the event floor.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {team.map((t, i) => (
            <div
              key={i}
              className="bg-white/10 border border-white/20 rounded-[20px] px-7 py-8 cursor-default transition-[border-color,background-color] duration-200 hover:bg-white/20 hover:border-white/40"
            >
              {/* Avatar */}
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 bg-white/20 border border-white/30">
                <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1rem] font-[800] text-white">
                  {t.initials}
                </span>
              </div>
              <div className="font-['Plus_Jakarta_Sans',sans-serif] text-[1rem] font-[700] text-white mb-1 tracking-[-0.01em]">
                {t.name}
              </div>
              <div className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.75rem] font-[600] text-white/70 mb-3.5 tracking-[0.02em]">
                {t.role}
              </div>
              <p className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.82rem] leading-[1.65] text-white/60">
                {t.bio}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
