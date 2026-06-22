import SectionLabel from "./SectionLabel";

export default function MissionSection() {
  return (
    <section className="bg-[#f8f8f8] px-4 md:px-6 2xl:px-24 py-20">
      <div className="mx-auto">
        <div className="mb-14">
          <SectionLabel text="Mission & Vision" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            {
              label: "Mission",
              headline: "Make event access infrastructure invisible.",
              body: "So organizers can focus entirely on the event — not the chaos of who's allowed in, where, and when. Every gate scan should be effortless. Every guest list should be bulletproof. Every check-in should take under three seconds.",
            },
            {
              label: "Vision",
              headline: "A world where no guest waits in a broken queue.",
              body: "And no organizer loses sleep the night before an event wondering if the system will hold. We're building toward a future where access management is so reliable, it becomes invisible — a solved problem, not an accepted failure.",
            },
          ].map((item, i) => (
            <div
              key={i}
              className={`rounded-3xl px-10 py-12 cursor-default transition-transform duration-200 hover:-translate-y-[3px] border ${
                i === 0
                  ? "bg-[#1e9579] border-[#1e9579]"
                  : "bg-white border-[#ebebeb]"
              }`}
            >
              <div
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-[0.72rem] font-[700] tracking-[0.1em] uppercase mb-5 ${
                  i === 0 ? "text-white/60" : "text-[#1e9579]"
                }`}
              >
                {item.label}
              </div>
              <h3
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.3rem,2.5vw,1.8rem)] font-[800] leading-[1.2] tracking-[-0.02em] mb-5 ${
                  i === 0 ? "text-white" : "text-[#0a0a0a]"
                }`}
              >
                {item.headline}
              </h3>
              <p
                className={`font-['Plus_Jakarta_Sans',sans-serif] text-[0.925rem] leading-[1.75] ${
                  i === 0 ? "text-white/75" : "text-[#0a0a0a]/55"
                }`}
              >
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
