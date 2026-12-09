import { MailPlus, RefreshCw, Users } from "lucide-react";
import { Spinner, pillOutline } from "../overview/UI";

export function TeamHeader({
  memberCount,
  pendingCount,
  loading,
  onRefresh,
}: {
  memberCount: number;
  pendingCount: number;
  loading: boolean;
  onRefresh: () => void;
}) {
  const stats = [
    { label: "Members", value: memberCount, Icon: Users },
    { label: "Pending invites", value: pendingCount, Icon: MailPlus },
  ];

  return (
    <header className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
            Team
          </h2>
          <p className="mt-2 max-w-xl text-sm text-black/60">
            Invite collaborators, manage roles and control what each person can
            do.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className={pillOutline}
        >
          {loading ? (
            <Spinner />
          ) : (
            <RefreshCw className="h-4 w-4" aria-hidden />
          )}
          Refresh
        </button>
      </div>

      <dl className="flex w-fit max-w-full divide-x-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white shadow-[4px_4px_0_0_#0d9488]">
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className="flex items-center gap-3 px-5 py-3">
            <Icon className="h-5 w-5 text-teal-600" aria-hidden />
            <div>
              <dd className="text-2xl font-semibold leading-none tabular-nums text-black">
                {loading ? "…" : value}
              </dd>
              <dt className="mt-1.5 text-xs text-black/60">{label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </header>
  );
}
