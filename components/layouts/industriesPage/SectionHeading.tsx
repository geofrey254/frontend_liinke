export default function SectionHeading({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <h2
      className={`text-[clamp(1.9rem,3.5vw,2.8rem)] font-extrabold leading-[1.15] tracking-tight mb-5 ${
        dark ? "text-white" : "text-neutral-950"
      }`}
    >
      {children}
    </h2>
  );
}
