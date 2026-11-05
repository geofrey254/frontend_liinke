const stats = [
  { label: "Events", value: "18" },
  { label: "Guests", value: "4,820" },
  { label: "Scans today", value: "1,248" },
  { label: "Revenue", value: "$12.4k" },
];

const activity = [
  "Import guest list for Africa Tech Summit",
  "2 duplicate scans blocked at VIP gate",
  "Onboarded 3 new operators to the team",
];

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <div className="space-y-6">
      <section>
        <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-3">
          Dashboard
        </p>
        <h2 className="text-[clamp(2rem,4vw,2.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black">
          Keep the whole operation in one place.
        </h2>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-black/50">{stat.label}</p>
            <p className="mt-3 text-[clamp(1.8rem,3vw,2.4rem)] font-extrabold tracking-[-0.04em] text-black">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm">
          <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-4">
            Recent Activity
          </p>
          <div className="space-y-3">
            {activity.map((item) => (
              <div
                key={item}
                className="rounded-2xl bg-[#f8f8f8] px-4 py-3 text-sm text-black/70"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm">
          <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-4">
            Next Steps
          </p>
          <ul className="space-y-3 text-sm leading-[1.7] text-black/65">
            <li>Connect billing for the first paid workspace.</li>
            <li>Set up event templates for recurring events.</li>
            <li>Invite your operations team and assign roles.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
