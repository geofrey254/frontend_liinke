import React from "react";

export default function ModalSideBar() {
  return (
    <div className="flex flex-col items-start text-white">
      <div>
        <h3 className="font-bold">New Event</h3>
      </div>

      <div className="mt-8">
        <p className="text-teal-600 uppercase text-xs font-bold">
          Setup Workflow
        </p>
        <h3 className="text-3xl font-semibold mt-4">
          Build the operational foundation.
        </h3>
        <p className="text-white/65 mt-4 font-light">
          Configure once, then invite teams and guests with confidence.
        </p>
      </div>

      {/* nav */}
      <div></div>
    </div>
  );
}
