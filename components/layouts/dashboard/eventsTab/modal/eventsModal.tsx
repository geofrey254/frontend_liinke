import { MdClose } from "react-icons/md";
import ModalSideBar from "./modalSideBar";
import { EventForm } from "./eventForm";

export default function EventsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="min-h-screen flex w-full z-50 bg-[#f8f8f8] text-black lg:grid lg:grid-cols-[280px_1fr] transition-all duration-300 ease-in-out">
      {/* sidebar */}
      <aside className="hidden border-r border-black/10 bg-black px-5 py-6 lg:flex lg:flex-col">
        <ModalSideBar />
      </aside>{" "}
      <div className="flex min-h-screen flex-col">
        <header className="flex relative items-center justify-between border-b border-black/10 bg-white px-4 py-4 md:px-6">
          <div>
            {/* Tab name */}
            <h1 className="text-lg font-bold text-black">Add New Event</h1>
          </div>
          <div className="flex absolute top-8 right-12 items-center gap-3">
            <button
              onClick={onClose}
              className="hidden text-2xl p-1 font-semibold cursor-pointer text-black hover:text-white bg-white border border-gray-400 hover:bg-black rounded-full md:inline-flex items-center justify-center w-12 h-12 transition-all duration-400 ease-in-out"
            >
              {" "}
              <MdClose />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">
          <EventForm />
        </main>
      </div>
    </div>
  );
}
