import { HiCheckCircle } from "react-icons/hi2";

export default function BulletItem({
  text,
  dark = false,
}: {
  text: string;
  dark?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <HiCheckCircle
        className={`mt-0.5 shrink-0 text-lg ${
          dark ? "text-teal-400" : "text-teal-600"
        }`}
      />
      <span
        className={`text-sm font-medium leading-relaxed ${
          dark ? "text-white/65" : "text-neutral-950/65"
        }`}
      >
        {text}
      </span>
    </div>
  );
}
