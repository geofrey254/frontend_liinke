import { Label } from "./Label";
import SectionHeading from "./SectionHeading";
import BulletItem from "./BulletItem";

export default function ModuleSection({
  label,
  headline,
  body,
  bullets,
  mockup,
  flip = false,
  dark = false,
}: {
  label: string;
  headline: React.ReactNode;
  body: string;
  bullets: string[];
  mockup: React.ReactNode;
  flip?: boolean;
  dark?: boolean;
}) {
  const copy = (
    <div>
      <div className="mb-4">
        <Label text={label} />
      </div>
      <SectionHeading dark={dark} className="mb-5">
        {headline}
      </SectionHeading>
      <p
        className={`font-sans text-[0.975rem] leading-[1.75] mb-7 ${
          dark ? "text-white/40" : "text-black/50"
        }`}
      >
        {body}
      </p>
      <div className="flex flex-col gap-2.5">
        {bullets.map((b, i) => (
          <BulletItem key={i} text={b} dark={dark} />
        ))}
      </div>
    </div>
  );

  return (
    <section
      className={`${dark ? "bg-black" : dark === false ? "" : "bg-[#f8f8f8]"} py-[100px] px-7`}
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[72px] items-center">
          {flip ? (
            <>
              {mockup}
              {copy}
            </>
          ) : (
            <>
              {copy}
              {mockup}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
