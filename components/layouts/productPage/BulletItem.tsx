import { FiCheck } from "react-icons/fi";

export default function BulletItem({
  text,
  dark = false,
}: {
  text: string;
  dark?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="w-[18px] h-[18px] rounded-full bg-teal-light border border-teal/20 flex items-center justify-center shrink-0 mt-0.5">
        <FiCheck className="text-teal-600 text-[0.55rem] font-extrabold" />
      </div>
      <span
        className={`font-sans text-[0.9rem] font-medium leading-[1.5] ${
          dark ? "text-white/65" : "text-black/65"
        }`}
      >
        {text}
      </span>
    </div>
  );
}
