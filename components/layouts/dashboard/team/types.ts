export type Role = "owner" | "admin" | "member" | "security";
export type InviteRole = Exclude<Role, "owner">;
export type Permission = { key: string; label: string };

export type Member = {
  id: number;
  user_id: number;
  email: string;
  full_name?: string | null;
  role: Role;
  status: string;
  created_at: string;
  effective_permissions?: string[];
};

export type Invitation = {
  id: number;
  email: string;
  role: InviteRole;
  status: "pending" | "accepted" | "revoked" | "expired";
  expires_at: string;
  created_at: string;
};

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  security: "Security",
};

export const memberName = (m: Pick<Member, "full_name" | "email">) =>
  m.full_name?.trim() || m.email;

export function initials(m: Pick<Member, "full_name" | "email">) {
  const parts = memberName(m)
    .split(/[\s@.]+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}
