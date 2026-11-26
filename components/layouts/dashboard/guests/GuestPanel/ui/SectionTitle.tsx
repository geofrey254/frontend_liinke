export function SectionTitle({
  n,
  title,
  hint,
}: {
  n: number;
  title: string;
  hint?: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-xs font-bold text-white">
        {n}
      </span>
      <div>
        <h4 className="text-base font-semibold leading-7 text-black">{title}</h4>
        {hint && <p className="text-sm text-black/55">{hint}</p>}
      </div>
    </div>
  );
}
