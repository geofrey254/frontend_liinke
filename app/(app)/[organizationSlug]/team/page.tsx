"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { MailPlus, RefreshCw, Shield, UserRound, Users, X } from "lucide-react";

type Role = "owner" | "admin" | "member";
type Member = {
  id: number;
  user_id: number;
  email: string;
  full_name?: string | null;
  role: Role;
  status: string;
  created_at: string;
};
type Invitation = {
  id: number;
  email: string;
  role: Exclude<Role, "owner">;
  status: "pending" | "accepted" | "revoked" | "expired";
  expires_at: string;
  created_at: string;
};

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadTeam = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [memberResponse, invitationResponse, organizationResponse] =
        await Promise.all([
          fetch("/api/team-members", { cache: "no-store" }),
          fetch("/api/team-invitations", { cache: "no-store" }),
          fetch("/api/organization/me", { cache: "no-store" }),
        ]);
      const [memberBody, invitationBody, organizationBody] = await Promise.all([
        memberResponse.json(),
        invitationResponse.json(),
        organizationResponse.json(),
      ]);
      if (!memberResponse.ok)
        throw new Error(memberBody.error ?? "Could not load team members.");
      if (!invitationResponse.ok)
        throw new Error(invitationBody.error ?? "Could not load invitations.");
      setMembers(memberBody.data ?? []);
      setInvitations(invitationBody.data ?? []);
      setIsOwner(
        organizationResponse.ok &&
          organizationBody.data?.membership?.role === "owner",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your team.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/team-invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error ?? "Could not send invitation.");
      setEmail("");
      setNotice(`Invitation sent to ${email}.`);
      await loadTeam();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not send invitation.",
      );
    } finally {
      setSending(false);
    }
  }

  async function invitationAction(id: number, action: "resend" | "revoke") {
    setBusyId(id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        action === "resend"
          ? `/api/team-invitations/${id}/resend`
          : `/api/team-invitations/${id}`,
        { method: action === "resend" ? "POST" : "DELETE" },
      );
      const body = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(body.error ?? `Could not ${action} invitation.`);
      setNotice(
        action === "resend"
          ? "Invitation email resent."
          : "Invitation revoked.",
      );
      await loadTeam();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Could not ${action} invitation.`,
      );
    } finally {
      setBusyId(null);
    }
  }

  const pending = invitations.filter((item) => item.status === "pending");

  return (
    <div className="space-y-7">
      <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm sm:p-8">
        <p className="mb-3 text-[0.72rem] font-bold uppercase tracking-widest text-teal-600">
          Workspace
        </p>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-black">
              Team & invitations
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-black/55">
              Invite collaborators and keep track of your organization members
              and outstanding invitations.
            </p>
          </div>
          <div className="flex gap-4 text-sm text-black/60">
            <span className="flex items-center gap-2">
              <Users size={16} />
              {members.length} members
            </span>
            <span className="flex items-center gap-2">
              <MailPlus size={16} />
              {pending.length} pending
            </span>
          </div>
        </div>
      </section>

      {(notice || error) && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${error ? "border-red-200 bg-red-50 text-red-700" : "border-teal-200 bg-teal-50 text-teal-800"}`}
        >
          {error || notice}
        </div>
      )}

      <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
            <MailPlus size={20} />
          </div>
          <div>
            <h2 className="font-bold text-black">Invite a teammate</h2>
            <p className="text-sm text-black/50">
              They'll receive a secure invitation link by email.
            </p>
          </div>
        </div>
        <form
          onSubmit={invite}
          className="grid gap-3 md:grid-cols-[1fr_180px_auto]"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="colleague@company.com"
            className="h-11 rounded-xl border border-black/15 px-4 text-sm outline-none focus:border-teal-600"
          />
          <select
            value={role}
            onChange={(event) =>
              setRole(event.target.value as "admin" | "member")
            }
            className="h-11 rounded-xl border border-black/15 bg-white px-3 text-sm outline-none focus:border-teal-600"
          >
            <option value="member">Member</option>
            {isOwner && <option value="admin">Admin</option>}
          </select>
          <button
            disabled={sending}
            className="h-11 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
          >
            {sending ? "Sending..." : "Send invitation"}
          </button>
        </form>
        <p className="mt-3 text-xs text-black/45">
          {isOwner
            ? "You can invite members and assign administrator privileges."
            : "Only the organization owner can assign the Admin role."}
        </p>
      </section>

      <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-black">People in your team</h2>
            <p className="mt-1 text-sm text-black/50">
              Current organization memberships.
            </p>
          </div>
          <button
            onClick={() => void loadTeam()}
            aria-label="Refresh team"
            className="rounded-lg border border-black/10 p-2 text-black/60 hover:bg-black/5"
          >
            <RefreshCw size={16} />
          </button>
        </div>
        {loading ? (
          <p className="py-8 text-center text-sm text-black/45">
            Loading team...
          </p>
        ) : members.length === 0 ? (
          <p className="py-8 text-center text-sm text-black/45">
            No team members found.
          </p>
        ) : (
          <div className="divide-y divide-black/5">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-full bg-black/5 p-2.5 text-black/55">
                    <UserRound size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-black">
                      {member.full_name || member.email}
                    </p>
                    <p className="truncate text-xs text-black/45">
                      {member.email}
                    </p>
                  </div>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-black/5 px-3 py-1.5 text-xs font-medium capitalize text-black/65">
                  <Shield size={13} />
                  {member.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5">
          <h2 className="font-bold text-black">Invitations</h2>
          <p className="mt-1 text-sm text-black/50">
            Track and manage invitations sent to your teammates.
          </p>
        </div>
        {loading ? (
          <p className="py-8 text-center text-sm text-black/45">
            Loading invitations...
          </p>
        ) : invitations.length === 0 ? (
          <p className="py-8 text-center text-sm text-black/45">
            You haven't invited anyone yet.
          </p>
        ) : (
          <div className="divide-y divide-black/5">
            {invitations.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-black">
                    {item.email}
                  </p>
                  <p className="mt-1 text-xs capitalize text-black/45">
                    {item.role} · {item.status} · Expires{" "}
                    {new Date(item.expires_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {item.status === "pending" && (
                    <>
                      <button
                        disabled={busyId === item.id}
                        onClick={() => void invitationAction(item.id, "resend")}
                        className="rounded-lg border border-black/10 px-3 py-2 text-xs font-semibold text-black/70 hover:bg-black/5 disabled:opacity-50"
                      >
                        Resend
                      </button>
                      <button
                        disabled={busyId === item.id}
                        onClick={() => void invitationAction(item.id, "revoke")}
                        aria-label={`Revoke invitation for ${item.email}`}
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <X size={15} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
