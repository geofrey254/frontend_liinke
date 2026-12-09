import { SlidersHorizontal } from "lucide-react";
import { PermissionsEditor } from "./PermissionsEditor";
import { RoleBadge } from "./RoleBadge";
import { initials, memberName, type Member, type Permission } from "./types";

export function MemberRow({
  member,
  canCustomize,
  editing,
  catalog,
  onToggleEdit,
  onSave,
}: {
  member: Member;
  canCustomize: boolean;
  editing: boolean;
  catalog: Permission[];
  onToggleEdit: () => void;
  onSave: (permissions: string[]) => Promise<boolean>;
}) {
  const name = memberName(member);
  const joined = new Date(member.created_at);
  const joinedLabel = Number.isNaN(joined.getTime())
    ? null
    : joined.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

  return (
    <li
      className={`rounded-2xl border-2 bg-white p-4 transition ${
        editing
          ? "border-black shadow-[4px_4px_0_0_#0d9488]"
          : "border-black/15 hover:-translate-y-0.5 hover:border-black hover:shadow-[4px_4px_0_0_#0d9488]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-black text-sm font-bold text-white ${
              member.user_id % 2 === 0 ? "bg-black" : "bg-teal-600"
            }`}
          >
            {initials(member)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-black">{name}</p>
            <p className="truncate text-sm text-black/55">
              {member.full_name ? member.email : "No name set"}
              {joinedLabel && ` · Joined ${joinedLabel}`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <RoleBadge role={member.role} />
          {canCustomize && (
            <button
              type="button"
              onClick={onToggleEdit}
              aria-expanded={editing}
              aria-label={`Customize access for ${name}`}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-black px-4 text-sm font-semibold text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
              Access
            </button>
          )}
        </div>
      </div>

      {editing && (
        <PermissionsEditor
          catalog={catalog}
          initial={member.effective_permissions ?? []}
          onSave={onSave}
          onCancel={onToggleEdit}
        />
      )}
    </li>
  );
}
