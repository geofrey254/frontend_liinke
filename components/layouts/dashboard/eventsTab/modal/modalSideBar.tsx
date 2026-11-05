import { Check, Circle } from "lucide-react";

export type EventFormSection = "basics" | "schedule" | "guests";

const sections: Array<{
  id: EventFormSection;
  number: string;
  title: string;
  description: string;
}> = [
  {
    id: "basics",
    number: "01",
    title: "Event basics",
    description: "Name and describe your event",
  },
  {
    id: "schedule",
    number: "02",
    title: "Schedule & place",
    description: "Set when and where it happens",
  },
  {
    id: "guests",
    number: "03",
    title: "Guest settings",
    description: "Plan registration and capacity",
  },
];

export default function ModalSideBar({
  activeSection,
  completedSections,
  onSectionChange,
}: {
  activeSection: EventFormSection;
  completedSections: EventFormSection[];
  onSectionChange: (section: EventFormSection) => void;
}) {
  return (
    <div className="flex h-full flex-col items-start text-white">
      <div className="border-b border-white/10 pb-6">
        <p className="text-sm font-semibold tracking-wide text-white">
          New event
        </p>
        <p className="mt-2 text-sm leading-6 text-white/55">
          A clear place to bring your team and guests together.
        </p>
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-400">
          Event setup
        </p>
        <h3 className="mt-4 text-2xl font-semibold leading-tight">
          Build an event people want to attend.
        </h3>
        <p className="mt-4 text-sm leading-6 text-white/60">
          Start with the essentials. You can refine guest communications and
          staffing after the event is saved.
        </p>
      </div>

      <nav aria-label="Event setup sections" className="mt-10 w-full space-y-2">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          const isComplete = completedSections.includes(section.id);

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors ${
                isActive
                  ? "bg-white text-black"
                  : "text-white/65 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isActive
                    ? "bg-teal-500 text-white"
                    : isComplete
                      ? "bg-teal-500/20 text-teal-300"
                      : "border border-white/20 text-white/45"
                }`}
              >
                {isComplete && !isActive ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  section.number
                )}
              </span>
              <span>
                <span className="block text-sm font-semibold">
                  {section.title}
                </span>
                <span
                  className={`mt-1 block text-xs ${
                    isActive ? "text-black/55" : "text-white/45"
                  }`}
                >
                  {section.description}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-white/45">
        <Circle className="h-3 w-3 fill-teal-400 text-teal-400" />
        Drafts are saved privately
      </div>
    </div>
  );
}
