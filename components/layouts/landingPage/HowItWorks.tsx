import { Button } from "@/components/ui/button";

const STEPS = [
  {
    number: "01",
    title: "Upload Guest Lists",
    description:
      "Import attendee data from Excel or CSV files — no reformatting or data prep required.",
  },
  {
    number: "02",
    title: "Generate Secure Passes",
    description:
      "Personalized QR credentials are created automatically for every guest the moment you upload.",
  },
  {
    number: "03",
    title: "Distribute Instantly",
    description:
      "Passes delivered via email, SMS, WhatsApp, or digital wallets — to guests' preferred channel.",
  },
  {
    number: "04",
    title: "Scan & Validate",
    description:
      "Gate teams verify access in under 3 seconds. Attendance logged automatically, in real time.",
  },
  {
    number: "05",
    title: "Monitor Operations",
    description:
      "Track attendance, occupancy, and access activity from a single live event dashboard.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-white py-20 sm:py-24 px-4 md:px-6 2xl:px-24">
      <div className="container-px mx-auto grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-12">
        {/* Left */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">
            How It Works
          </p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[44px]">
            Spreadsheet to secure guest access in minutes
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/55">
            A five-step workflow that eliminates manual coordination and
            replaces it with intelligent, automated guest operations.
          </p>
          <Button size="lg" className="mt-8" asChild>
            <a href="#get-started">Get Started Free</a>
          </Button>
        </div>

        {/* Right: timeline */}
        <ol className="relative flex flex-col">
          {STEPS.map((step, i) => (
            <li
              key={step.number}
              className="relative flex gap-5 pb-10 last:pb-0"
            >
              {i !== STEPS.length - 1 && (
                <span className="absolute left-3.75 top-8 h-[calc(100%-1rem)] w-px bg-line" />
              )}
              <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
                {step.number}
              </span>
              <div className="pt-0.5">
                <h3 className="text-base font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 max-w-md text-[14px] leading-relaxed text-ink/50">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
