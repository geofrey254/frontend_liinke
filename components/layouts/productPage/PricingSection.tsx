import { Label } from "./Label";
import SectionHeading from "./SectionHeading";
import { FiCheck } from "react-icons/fi";

export default function PricingSection() {
  const tiers = [
    {
      name: "Starter",
      price: "Free",
      period: "forever",
      desc: "For teams running occasional small-scale events.",
      cta: "Start Free",
      ctaLink: "/",
      featured: false,
      features: [
        "Up to 3 events per month",
        "500 guests per event",
        "QR pass generation",
        "Email pass delivery",
        "Basic attendance tracking",
        "Standard support",
      ],
    },
    {
      name: "Professional",
      price: "$299",
      period: "per month",
      note: "$349/mo billed monthly",
      desc: "For organizations running regular events at scale.",
      cta: "Start Free Trial",
      ctaLink: "/",
      featured: true,
      features: [
        "20 events per month",
        "5,000 guests per event",
        "All pass types + expiry controls",
        "Email, SMS & WhatsApp delivery",
        "Real-time analytics dashboard",
        "Offline scanning",
        "Role-based access control",
        "Priority support",
      ],
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "pricing",
      desc: "For large organizations with complex, multi-event programs.",
      cta: "Contact Sales",
      ctaLink: "mailto:sales@liinke.io",
      featured: false,
      features: [
        "Unlimited events & guests",
        "White-label platform",
        "API & webhook access",
        "SSO & advanced security",
        "Dedicated Customer Success Manager",
        "99.9% SLA guarantee",
        "Custom onboarding program",
        "Audit logs & compliance reports",
      ],
    },
  ];

  return (
    <section id="pricing" className="bg-[#f8f8f8] py-[100px] px-7">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center max-w-[520px] mx-auto mb-16">
          <div className="mb-4">
            <Label text="Pricing" />
          </div>
          <SectionHeading className="mb-4">
            Simple, transparent pricing
          </SectionHeading>
          <p className="font-sans text-[0.95rem] leading-[1.7] text-black/50">
            Start free. Scale when you need to. No hidden fees.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-[440px] md:max-w-none mx-auto">
          {tiers.map((tier, i) => (
            <div
              key={i}
              className={`rounded-[24px] p-9 relative cursor-default transition-transform duration-200 hover:-translate-y-1 ${
                tier.featured
                  ? "bg-teal-600 border border-teal-600"
                  : "bg-white border border-[#ebebeb]"
              }`}
            >
              {tier.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-black text-white font-sans text-[0.65rem] font-bold tracking-[0.08em] uppercase px-3.5 py-1 rounded-full whitespace-nowrap">
                  Most Popular
                </div>
              )}

              <div
                className={`font-sans text-[0.72rem] font-bold tracking-[0.1em] uppercase mb-4 ${
                  tier.featured ? "text-white/70" : "text-teal-600"
                }`}
              >
                {tier.name}
              </div>

              <div className="mb-1.5">
                <span
                  className={`font-sans text-[clamp(2rem,4vw,2.8rem)] font-extrabold tracking-[-0.04em] leading-none ${
                    tier.featured ? "text-white" : "text-black"
                  }`}
                >
                  {tier.price}
                </span>
                <span
                  className={`font-sans text-[0.85rem] font-normal ml-1.5 ${
                    tier.featured ? "text-white/60" : "text-black/50"
                  }`}
                >
                  {tier.period}
                </span>
              </div>

              {tier.note && (
                <div
                  className={`font-sans text-[0.72rem] mb-1.5 ${
                    tier.featured ? "text-white/50" : "text-black/40"
                  }`}
                >
                  {tier.note}
                </div>
              )}

              <p
                className={`font-sans text-[0.85rem] leading-[1.6] mb-7 ${
                  tier.featured ? "text-white/65" : "text-black/50"
                }`}
              >
                {tier.desc}
              </p>

              <div
                className={`h-px mb-6 ${
                  tier.featured ? "bg-white/15" : "bg-[#ebebeb]"
                }`}
              />

              <div className="flex flex-col gap-2.5 mb-8">
                {tier.features.map((f, j) => (
                  <div key={j} className="flex items-start gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center mt-0.5 border ${
                        tier.featured
                          ? "bg-white/20 border-white/30"
                          : "bg-teal-light border-teal/20"
                      }`}
                    >
                      <FiCheck
                        className={`text-[0.5rem] font-extrabold ${
                          tier.featured ? "text-white" : "text-teal-600"
                        }`}
                      />
                    </div>
                    <span
                      className={`font-sans text-[0.82rem] font-medium leading-[1.45] ${
                        tier.featured ? "text-white/80" : "text-black/65"
                      }`}
                    >
                      {f}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href={tier.ctaLink}
                className={`block text-center font-sans text-[0.9rem] font-bold no-underline py-[13px] rounded-full transition-opacity duration-150 hover:opacity-88 ${
                  tier.featured
                    ? "bg-white text-teal-600"
                    : "bg-teal-600 text-white"
                }`}
              >
                {tier.cta}
              </a>
            </div>
          ))}
        </div>

        <div className="mt-7 text-center">
          <p className="font-sans text-[0.85rem] text-black/50">
            All plans include unlimited gates, unlimited scanners, and no
            per-scan fees.
            <a
              href="mailto:hello@liinke.io"
              className="text-teal-600 font-semibold ml-1 no-underline"
            >
              Questions? Talk to us →
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
