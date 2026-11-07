"use client";

import { useState } from "react";
import { MdClose } from "react-icons/md";
import ModalSideBar, { type EventFormSection } from "./modalSideBar";
import { EventForm } from "./eventForm";
import type { Event } from "@/lib/schemas/event-schema";

export default function EventsModal({
  onClose,
  event,
}: {
  onClose: () => void;
  event?: Event;
}) {
  const [activeSection, setActiveSection] =
    useState<EventFormSection>("basics");
  const [completedSections, setCompletedSections] = useState<
    EventFormSection[]
  >([]);

  const handleSectionComplete = (section: EventFormSection) => {
    setCompletedSections((current) =>
      current.includes(section) ? current : [...current, section],
    );
  };

  return (
    <div className="flex max-h-[92vh] min-h-[680px] w-full max-w-6xl overflow-hidden rounded-3xl bg-[#f8f8f8] text-black shadow-2xl">
      <aside className="hidden w-[280px] shrink-0 border-r border-white/10 bg-black px-5 py-6 lg:flex lg:flex-col">
        <ModalSideBar
          activeSection={activeSection}
          completedSections={completedSections}
          onSectionChange={setActiveSection}
        />
      </aside>{" "}
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-black/10 bg-white px-5 py-4 md:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
              Event workspace
            </p>
            <h1 className="mt-1 text-xl font-bold text-black">
              {event ? "Edit event" : "Create event"}
            </h1>
          </div>
          <button
            onClick={onClose}
            aria-label="Close event form"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-2xl text-black transition-colors hover:bg-black hover:text-white"
          >
            <MdClose />
          </button>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-5 py-7 md:px-10 md:py-9">
          <EventForm
            initialEvent={event}
            activeSection={activeSection}
            onCancel={onClose}
            onSectionChange={setActiveSection}
            onSectionComplete={handleSectionComplete}
          />
        </main>
      </div>
    </div>
  );
}
