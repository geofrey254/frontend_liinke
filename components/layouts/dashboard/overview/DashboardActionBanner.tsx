import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import type { OverviewData } from "./dashboardData";
import { fmt } from "./UI";

type Nudge = { title: string; body: string; href: string; cta: string };

/** The single most useful next step, based on what the data shows. */
function pickNudge(data: OverviewData, slug: string): Nudge | null {
  if (data.events.length === 0) {
    return {
      title: "Create your first event",
      body: "Events hold your guest list, passes and entry rules. Start with one.",
      href: `/${slug}/events`,
      cta: "Go to events",
    };
  }

  const focus = data.focus;
  const eligible = focus?.event.eligible ?? null;
  const passes = focus?.activePasses ?? null;
  if (
    focus &&
    focus.event.phase !== "ended" &&
    eligible !== null &&
    passes !== null &&
    eligible > passes
  ) {
    const missing = eligible - passes;
    return {
      title: `${fmt(missing)} ${missing === 1 ? "guest has" : "guests have"} no pass yet`,
      body: `Generate passes for ${focus.event.name} so everyone can be scanned in.`,
      href: `/${slug}/passes`,
      cta: "Open passes",
    };
  }

  const { members, pending } = data.team;
  if (pending !== null && pending > 0) {
    return {
      title: `${fmt(pending)} team ${pending === 1 ? "invitation is" : "invitations are"} still pending`,
      body: "Teammates can monitor arrivals once they accept.",
      href: `/${slug}/team`,
      cta: "View invitations",
    };
  }
  if (members !== null && members <= 1) {
    return {
      title: "You're the only one here",
      body: "Invite your operations team so everyone can monitor arrivals.",
      href: `/${slug}/team`,
      cta: "Invite team",
    };
  }
  return null;
}

export function DashboardActionBanner({
  data,
  slug,
}: {
  data: OverviewData;
  slug: string;
}) {
  const nudge = pickNudge(data, slug);
  if (!nudge) return null;

  return (
    <section className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-black bg-teal-50 p-5 shadow-[4px_4px_0_0_#000] sm:flex-row sm:items-center md:px-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-black bg-white text-teal-700">
          <Clock3 className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="font-semibold text-black">{nudge.title}</p>
          <p className="mt-1 text-sm text-black/65">{nudge.body}</p>
        </div>
      </div>
      <Link
        href={nudge.href}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
      >
        {nudge.cta}
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}
