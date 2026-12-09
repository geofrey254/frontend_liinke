import { Crown, Eye, ShieldCheck, UserRound } from "lucide-react";
import { ROLE_LABEL, type Role } from "./types";

const STYLE: Record<Role, { Icon: React.ElementType; className: string }> = {
  owner: { Icon: Crown, className: "border-black bg-black text-white" },
  admin: { Icon: ShieldCheck, className: "border-teal-600 text-teal-700" },
  security: { Icon: Eye, className: "border-amber-500 text-amber-700" },
  member: { Icon: UserRound, className: "border-black/25 text-black/65" },
};

export function RoleBadge({ role }: { role: Role }) {
  const { Icon, className } = STYLE[role];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {ROLE_LABEL[role]}
    </span>
  );
}
