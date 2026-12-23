import { headingFont } from "@/fonts/fonts";

export function Problem() {
  return (
    <section className=" bg-black py-10 md:py-12 md:px-24">
      <div className="px-4 md:px-6 2xl:px-24 mx-auto grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-20">
        {/* Left */}
        <div>
          <h2
            className={`${headingFont.className} text-4xl font-medium leading-[1.1] tracking-tight text-ink md:text-5xl text-white`}
          >
            Provide secure, organized events at all times.
          </h2>
        </div>

        <div>
          <p className="max-w-full text-lg leading-relaxed text-white/80">
            Most organizations still rely on spreadsheets, manual guest lists,
            and disconnected tools. The result is a cascade of operational
            failures on event day.
          </p>
        </div>
      </div>
    </section>
  );
}
