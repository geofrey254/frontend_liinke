import { headingFont } from "@/fonts/fonts";
import { FaStarOfLife } from "react-icons/fa6";

const ENTERPRISE_FEATURES = [
  {
    title: "Multi-team workspaces",
    description: "Separate workspace per team or event, all under one account.",
  },
  {
    title: "Role-based permissions",
    description:
      "Granular access control so each team member sees only what they need.",
  },
  {
    title: "Audit trails",
    description:
      "Complete log of every action taken on the platform — searchable and exportable.",
  },
  {
    title: "White-label capabilities",
    description:
      "Deploy Liinke under your own brand with custom domains and design.",
  },
  {
    title: "API integrations",
    description:
      "Connect Liinke to your CRM, HR system, or event management stack.",
  },
  {
    title: "Dedicated onboarding",
    description:
      "A team that gets you from zero to live event in days, not weeks.",
  },
];

export function Enterprise() {
  return (
    <section className="bg-white py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
      <div className="px-4 md:px-6 2xl:px-24 mx-auto grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-16">
        {/* Left */}
        <div>
          <h2
            className={`${headingFont.className} mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink md:text-6xl 2xl:text-7xl`}
          >
            Designed for enterprise operations
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/55">
            Liinke is built with the controls modern organizations require —
            whether managing 500 guests or 50,000 attendees.
          </p>

          <div className="mt-9 flex max-w-md items-center justify-between gap-6 rounded-2xl bg-gray-100 px-7 py-6">
            <div>
              <p className="text-3xl font-extrabold text-ink">500</p>
              <p className="mt-1 text-[12px] text-ink/40">guests</p>
            </div>
            <div className="h-px flex-1 bg-gray-300" />
            <div className="text-right">
              <p className="text-3xl font-extrabold text-teal-600">1K+</p>
              <p className="mt-1 text-[12px] text-ink/40">attendees</p>
            </div>
          </div>
        </div>

        {/* Right: feature list */}
        <ul className="flex flex-col gap-4">
          {ENTERPRISE_FEATURES.map((f) => (
            <li
              key={f.title}
              className="rounded-2xl bg-gray-100 px-6 py-5 border border-gray-200"
            >
              <div className="flex items-start gap-3">
                <FaStarOfLife />{" "}
                <div>
                  <h3 className="text-[15px] font-bold text-black">
                    {f.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink/45">
                    {f.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
