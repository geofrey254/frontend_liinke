const INDUSTRIES = [
  {
    name: "Universities",
    description:
      "Graduations, alumni events, student access management, and parent invitations at institutional scale.",
  },
  {
    name: "Corporate Organizations",
    description:
      "Conferences, AGMs, investor meetings, internal events, and product launches with full audit trails.",
  },
  {
    name: "Governments & NGOs",
    description:
      "Delegate accreditation, restricted summits, and high-security access for sensitive events.",
  },
  {
    name: "Religious Organizations",
    description:
      "Large-scale conferences, leadership events, crusades, and gatherings with complex crowd needs.",
  },
  {
    name: "Sports & Entertainment",
    description:
      "Media accreditation, backstage access, crew management, and VIP entry across multiple zones.",
  },
];

export function Industries() {
  return (
    <section
      id="industries"
      className="bg-black py-20 sm:py-24 px-4 md:px-6 2xl:px-24"
    >
      <div className="container-px mx-auto grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left */}
        <div className="max-w-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
            Industries
          </p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-[44px] w-[90%]">
            Built for organizations that run events at scale
          </h2>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/45">
            From 500-seat ceremonies to 50,000-person summits — Liinke handles
            it.
          </p>
        </div>

        {/* Right: list */}
        <div className="flex flex-col gap-4">
          {INDUSTRIES.map((ind) => (
            <div
              key={ind.name}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:grid-cols-[180px_1fr] sm:items-center sm:gap-6"
            >
              <h3 className="text-[15px] font-bold text-white">{ind.name}</h3>
              <p className="text-[13px] leading-relaxed text-white/40">
                {ind.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
