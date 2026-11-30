import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import type { ScanOutcome, ScanRow } from "./dashboardData";

const ICON: Record<ScanOutcome, { Icon: React.ElementType; style: string }> = {
  accepted: { Icon: CheckCircle2, style: "bg-teal-400/15 text-teal-300" },
  duplicate: { Icon: ShieldAlert, style: "bg-amber-400/15 text-amber-300" },
  rejected: { Icon: XCircle, style: "bg-red-400/15 text-red-300" },
};

function humanize(value: string) {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const sameDay = date.toDateString() === new Date().toDateString();
  return date.toLocaleString("en-US", {
    ...(sameDay ? {} : { month: "short", day: "numeric" }),
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function LiveActivityCard({
  scans,
  isLive,
  slug,
}: {
  scans: ScanRow[];
  isLive: boolean;
  slug: string;
}) {
  const shown = scans.slice(0, 5);
  const multipleEvents = new Set(shown.map((scan) => scan.eventId)).size > 1;

  return (
    <section className="flex flex-col rounded-3xl border-2 border-black bg-black p-5 text-white shadow-[6px_6px_0_0_#0d9488] md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight">
            {isLive ? "Right now" : "Recent activity"}
          </h3>
          <p className="mt-1 text-sm text-white/60">Latest entry attempts.</p>
        </div>
        {isLive && (
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/50 bg-teal-400/15 px-3 py-1 text-xs font-semibold text-teal-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative h-2 w-2 rounded-full bg-teal-400" />
            </span>
            Live
          </span>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="flex flex-1 items-center justify-center py-10 text-center text-sm text-white/60">
          No scans yet. They show up here as guests arrive.
        </p>
      ) : (
        <ul className="mt-5 flex-1 space-y-4">
          {shown.map((scan) => {
            const { Icon, style } = ICON[scan.outcome] ?? ICON.rejected;
            const detail = [
              scan.zoneName || "Main entry",
              multipleEvents ? scan.eventName : null,
              formatWhen(scan.scannedAt),
            ]
              .filter(Boolean)
              .join(", ");
            return (
              <li key={`${scan.eventId}-${scan.id}`} className="flex gap-3">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${style}`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {scan.guestName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-white/55">
                    {detail}
                  </p>
                  {scan.outcome !== "accepted" && scan.reason && (
                    <p className="mt-0.5 truncate text-xs text-white/55">
                      {humanize(scan.reason)}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        href={`/${slug}/attendance`}
        className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-sm font-semibold text-teal-300 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
      >
        Open attendance
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}
