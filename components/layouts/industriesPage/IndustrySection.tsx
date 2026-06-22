import BulletItem from "./BulletItem";
import SectionHeading from "./SectionHeading";
import SectionLabel from "./SectionLabel";
import UseCasePill from "./UseCasePill";

export default function IndustrySection({
  id,
  label,
  headline,
  intro,
  body,
  bullets,
  useCases,
  mockup,
  flip = false,
  dark = false,
}: {
  id: string;
  label: string;
  headline: React.ReactNode;
  intro: string;
  body: string;
  bullets: string[];
  useCases: string[];
  mockup: React.ReactNode;
  flip?: boolean;
  dark?: boolean;
}) {
  const copy = (
    <div>
      <div className="mb-3.5">
        <SectionLabel text={label} />
      </div>
      <SectionHeading dark={dark}>{headline}</SectionHeading>
      <p
        className={`text-base leading-[1.7] font-medium mb-4 ${
          dark ? "text-white/60" : "text-neutral-950/55"
        }`}
      >
        {intro}
      </p>
      <p
        className={`text-[0.9rem] leading-[1.75] mb-7 ${
          dark ? "text-white/42" : "text-neutral-950/50"
        }`}
      >
        {body}
      </p>

      <div className="flex flex-col gap-2.5 mb-7">
        {bullets.map((b, i) => (
          <BulletItem key={i} text={b} dark={dark} />
        ))}
      </div>

      <div>
        <div
          className={`text-[0.65rem] font-bold uppercase tracking-[0.1em] mb-2.5 ${
            dark ? "text-white/30" : "text-neutral-950/30"
          }`}
        >
          Common use cases
        </div>
        <div className="flex flex-wrap gap-1.5">
          {useCases.map((u, i) => (
            <UseCasePill key={i} text={u} dark={dark} />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <section
      id={id}
      className={`py-24 px-4 md:px-6 2xl:px-24 ${dark ? "bg-neutral-950" : flip ? "bg-neutral-50" : "bg-white"}`}
    >
      <div className=" mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-[72px] items-center">
          {flip ? (
            <>
              <div>{mockup}</div>
              <div>{copy}</div>
            </>
          ) : (
            <>
              <div>{copy}</div>
              <div>{mockup}</div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
