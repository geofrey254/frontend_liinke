"use client";

import { FormEvent, useState } from "react";
import { MailPlus, Send } from "lucide-react";
import { Spinner, panel } from "../overview/UI";
import { inputClass, pillPrimary, selectClass } from "../guests/GuestPanel/styles";
import type { InviteRole } from "./types";

export function InviteForm({
  isOwner,
  onInvite,
}: {
  isOwner: boolean;
  onInvite: (email: string, role: InviteRole) => Promise<boolean>;
}) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InviteRole>("member");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    const ok = await onInvite(email.trim(), role);
    setSending(false);
    if (ok) setEmail("");
  }

  return (
    <section className={`${panel} p-5 md:p-6`}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-black bg-teal-600 text-white">
          <MailPlus className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h3 className="text-lg font-extrabold tracking-tight text-black">
            Invite a teammate
          </h3>
          <p className="text-sm text-black/60">
            They&apos;ll get a secure invitation link by email.
          </p>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="mt-5 grid gap-3 md:grid-cols-[1fr_200px_auto]"
      >
        <label className="sr-only" htmlFor="invite-email">
          Email address
        </label>
        <input
          id="invite-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="colleague@company.com"
          className={inputClass}
        />
        <label className="sr-only" htmlFor="invite-role">
          Role
        </label>
        <select
          id="invite-role"
          value={role}
          onChange={(e) => setRole(e.target.value as InviteRole)}
          className={selectClass}
        >
          <option value="member">Member</option>
          <option value="security">Security (scan passes)</option>
          {isOwner && <option value="admin">Admin</option>}
        </select>
        <button type="submit" disabled={sending} className={pillPrimary}>
          {sending ? <Spinner /> : <Send className="h-4 w-4" aria-hidden />}
          {sending ? "Sending…" : "Send invite"}
        </button>
      </form>
      <p className="mt-3 text-xs text-black/50">
        Only owners can grant extra permissions. You can fine-tune access after
        they join.
      </p>
    </section>
  );
}
