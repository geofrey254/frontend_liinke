import { Button } from "@/components/ui/button";
import { headingFont } from "@/fonts/fonts";
import Link from "next/link";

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
    <section className="bg-white/65 py-20 sm:py-24 px-4 md:px-24">
      <div className="mx-auto flex flex-col px-4 md:px-6 2xl:px-24">
        {/* Left */}
        <div className="grid grid-cols-2 xl:mr-12 2xl:mr-40">
          <div>
            <Button
              size="lg"
              className="mt-8 rounded-full bg-black hover:bg-teal-60"
              asChild
            >
              <Link href="/signup">Try For Free</Link>
            </Button>
          </div>
          <div>
            <h2
              className={`${headingFont.className} mt-4 text-4xl leading-[1.1] tracking-tight text-black md:text-6xl 2xl:text-7xl`}
            >
              Spreadsheet to secure guest access in minutes
            </h2>
            <p className="mt-5 max-w-full text-lg leading-relaxed text-ink/55">
              A five-step workflow that eliminates manual coordination and
              replaces it with intelligent, automated guest operations.
            </p>
          </div>
        </div>

        {/* Right: timeline */}
        <ol className="relative grid grid-cols-3 gap-4 md:mt-12">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="relative flex px-8 py-6 bg-black rounded-lg"
            >
              <div className="pt-0.5">
                <h3 className="text-base md:text-xl font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 max-w-md text-[14px] leading-relaxed text-white/60">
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
