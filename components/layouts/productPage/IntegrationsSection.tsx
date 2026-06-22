import { Label } from "./Label";
import SectionHeading from "./SectionHeading";
import { FiCheck } from "react-icons/fi";

export default function IntegrationsSection() {
  const channels = [
    { name: "Email", desc: "Invitations, reminders, pass delivery" },
    { name: "SMS", desc: "Gate instructions, last-minute updates" },
    { name: "WhatsApp", desc: "Passes + rich message delivery" },
    { name: "Apple Wallet", desc: "Native iOS pass storage" },
    { name: "Google Wallet", desc: "Native Android pass storage" },
    { name: "API / Webhooks", desc: "Custom integrations & automation" },
  ];

  const tools = [
    { name: "Microsoft Excel", type: "Import" },
    { name: "Google Sheets", type: "Import" },
    { name: "CSV Upload", type: "Import" },
    { name: "Salesforce CRM", type: "Sync" },
    { name: "HubSpot", type: "Sync" },
    { name: "Eventbrite", type: "Sync" },
    { name: "Zapier", type: "Automate" },
    { name: "REST API", type: "Build" },
  ];

  return (
    <section className="bg-black py-[100px] px-7">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center max-w-[560px] mx-auto mb-16">
          <div className="mb-4">
            <Label text="Integrations" />
          </div>
          <SectionHeading dark className="mb-4">
            Fits into how your team already works
          </SectionHeading>
          <p className="font-sans text-[0.95rem] leading-[1.7] text-white/40">
            Import guest data from the tools you already use. Deliver passes
            through the channels your guests prefer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Delivery channels */}
          <div className="border border-white/8 rounded-[20px] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/7 bg-white/3">
              <div className="font-sans text-[0.72rem] font-bold text-white/35 tracking-[0.1em] uppercase">
                Delivery Channels
              </div>
            </div>
            {channels.map((c, i) => (
              <div
                key={i}
                className={`flex justify-between items-center px-5 py-4 transition-colors duration-150 hover:bg-white/3 cursor-default ${
                  i < channels.length - 1 ? "border-b border-white/5" : ""
                }`}
              >
                <div>
                  <div className="font-sans text-[0.875rem] font-bold text-white">
                    {c.name}
                  </div>
                  <div className="font-sans text-[0.72rem] text-white/35 mt-0.5">
                    {c.desc}
                  </div>
                </div>
                <div className="w-7 h-7 rounded-[8px] bg-teal-light flex items-center justify-center shrink-0">
                  <FiCheck className="text-teal-600 text-[0.65rem] font-extrabold" />
                </div>
              </div>
            ))}
          </div>

          {/* Tools */}
          <div className="border border-white/8 rounded-[20px] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/7 bg-white/3">
              <div className="font-sans text-[0.72rem] font-bold text-white/35 tracking-[0.1em] uppercase">
                Tools & Platforms
              </div>
            </div>
            <div className="grid grid-cols-2">
              {tools.map((t, i) => (
                <div
                  key={i}
                  className={`px-[18px] py-4 transition-colors duration-150 hover:bg-white/3 cursor-default ${
                    i % 2 === 0 ? "border-r border-white/5" : ""
                  } ${i < tools.length - 2 ? "border-b border-white/5" : ""}`}
                >
                  <div className="font-sans text-[0.82rem] font-bold text-white mb-0.5">
                    {t.name}
                  </div>
                  <div className="font-sans text-[0.62rem] font-bold text-teal-600 tracking-[0.06em]">
                    {t.type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
