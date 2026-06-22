import Link from "next/link";

const ORGS = [
  "Universities",
  "Government Agencies",
  "Enterprises",
  "Faith Organizations",
  "Sports & Entertainment Venues",
  "Media Companies",
];

export function TrustBar() {
  return (
    <section className="border-t border-line-soft bg-teal-600 py-10 lg:py-12 px-4 md:px-6 2xl:px-24">
      <div className="container-px mx-auto">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-white/80">
            Built for organizations{" "}
            <span className="text-black font-semibold"> managing events</span>,
            venues, and communities at scale
          </p>
          <Link
            href="#about"
            className="text-sm font-semibold text-white hover:text-teal-700"
          >
            Learn More →
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {ORGS.map((org) => (
            <span
              key={org}
              className="rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-white/80"
            >
              {org}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
