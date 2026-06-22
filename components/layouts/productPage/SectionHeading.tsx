export default function SectionHeading({
  children,
  dark = false,
  className = "",
}: {
  children: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <h2
      className={`font-sans text-[clamp(1.9rem,3.5vw,2.8rem)] font-extrabold leading-[1.15] tracking-[-0.025em] ${
        dark ? "text-white" : "text-black"
      } ${className}`}
    >
      {children}
    </h2>
  );
}
