import {
  HiOutlineUserGroup,
  HiOutlineQrCode,
  HiOutlineShieldCheck,
  HiOutlineChartBar,
  HiOutlineWifi,
  HiOutlineChatBubbleLeftRight,
} from "react-icons/hi2";
import type { IconType } from "react-icons";
import { headingFont } from "@/fonts/fonts";

interface Feature {
  icon: IconType;
  title: string;
  description: string;
  points: string[];
}

const FEATURES: Feature[] = [
  {
    icon: HiOutlineUserGroup,
    title: "Bulk Guest Onboarding",
    description:
      "Upload attendee data from Excel or CSV and automatically generate secure digital passes for thousands of guests in minutes.",
    points: [
      "Excel & CSV import",
      "Auto-pass generation",
      "No manual data entry",
    ],
  },
  {
    icon: HiOutlineQrCode,
    title: "Smart Digital Passes",
    description:
      "Every pass is QR-encoded with expiry controls, anti-duplication logic, and real-time validation at gates.",
    points: [
      "QR-based validation",
      "Anti-fraud protection",
      "Sub-3 second scan time",
    ],
  },
  {
    icon: HiOutlineShieldCheck,
    title: "Access Control & Accreditation",
    description:
      "Define attendee categories with custom zone permissions so each person only accesses what they're authorized for.",
    points: [
      "Role-based access zones",
      "Custom permissions",
      "Multi-category events",
    ],
  },
  {
    icon: HiOutlineChartBar,
    title: "Real-Time Attendance Tracking",
    description:
      "Watch arrivals, occupancy, and no-shows update live from a single dashboard as your event unfolds.",
    points: [
      "Live occupancy data",
      "No-show detection",
      "Multi-gate visibility",
    ],
  },
  {
    icon: HiOutlineWifi,
    title: "Offline Scanning",
    description:
      "Gates stay operational even when connectivity drops. All scan data syncs automatically when connection returns.",
    points: [
      "Offline-first design",
      "Auto sync on reconnect",
      "Zero data loss",
    ],
  },
  {
    icon: HiOutlineChatBubbleLeftRight,
    title: "Automated Communications",
    description:
      "Invitations, reminders, gate instructions, and updates sent via email, SMS, and WhatsApp automatically.",
    points: ["Email, SMS & WhatsApp", "Scheduled sends", "Custom messaging"],
  },
];

export function Features() {
  return (
    <section
      id="product"
      className="bg-gray-100 py-20 sm:py-24 px-4 md:px-6 2xl:px-24"
    >
      <div className="container-px mx-auto">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>

            <h2
              className={`${headingFont.className} max-w-lg text-4xl font-medium leading-[1.1] tracking-tight text-ink md:text-6xl 2xl:text-7xl`}
            >
              Learn about our product and core features
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-ink/55">
            Six core capabilities that replace the patchwork of tools most event
            teams rely on today — all in one platform.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-line-soft bg-white border-black p-7 transition-shadow hover:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.08)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <Icon size={18} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">
                  {f.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-ink/50">
                  {f.description}
                </p>
                <ul className="mt-4 flex flex-col gap-2">
                  {f.points.map((p) => (
                    <li
                      key={p}
                      className="flex items-center gap-2 text-[13px] text-ink/60"
                    >
                      <span className="h-1 w-1 shrink-0 rounded-full bg-teal-500" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
