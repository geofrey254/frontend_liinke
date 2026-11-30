import Link from "next/link";

type MetricCardProps = {
  label: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  href: string;
  /** Short chip next to the value. Omitted when there's nothing real to say. */
  badge?: { text: string; tone: "good" | "bad" | "neutral" } | null;
};

const BADGE = {
  good: "border-teal-600/40 bg-teal-50 text-teal-800",
  bad: "border-red-400/50 bg-red-50 text-red-700",
  neutral: "border-black/15 bg-black/[0.03] text-black/65",
} as const;

export function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  href,
  badge,
}: MetricCardProps) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border-2 border-black/15 bg-white p-5 transition hover:border-black hover:shadow-[4px_4px_0_0_#0d9488] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-black/60">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-black bg-teal-600 text-white">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="text-3xl font-extrabold tabular-nums tracking-tight text-black">
          {value}
        </p>
        {badge && (
          <span
            className={`mb-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE[badge.tone]}`}
          >
            {badge.text}
          </span>
        )}
      </div>
      <p className="mt-1 truncate text-xs text-black/55">{description}</p>
    </Link>
  );
}
