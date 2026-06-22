export default function UseCasePill({
  text,
  dark = false,
}: {
  text: string;
  dark?: boolean;
}) {
  return (
    <span
      className={`text-xs font-semibold rounded-full px-3 py-1 border ${
        dark
          ? "text-white/50 border-white/[0.12]"
          : "text-neutral-950/50 border-neutral-200"
      }`}
    >
      {text}
    </span>
  );
}
