"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

type Invitation = {
  organization_name: string;
  organization_slug: string;
  email: string;
  role: string;
  status: string;
  expires_at: string;
};

function InvitationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const token = searchParams.get("token") ?? "";
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("This invitation link is missing its token.");
      setLoading(false);
      return;
    }
    let active = true;
    fetch(`/api/invitations/lookup?token=${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "This invitation could not be found.");
        if (active) setInvitation(body.data);
      })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Unable to load invitation."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  async function accept() {
    setAccepting(true); setError("");
    try {
      const response = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not accept invitation.");
      router.replace(`/${body.data.organization_slug}/dashboard`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not accept invitation.");
      setAccepting(false);
    }
  }

  const callbackUrl = `/invite/accept?token=${encodeURIComponent(token)}`;

  return (
    <div className="mx-auto w-full max-w-xl rounded-[24px] border border-black/10 bg-white p-7 shadow-sm sm:p-9">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-teal-600">Liinke team invitation</p>
      <h1 className="text-2xl font-extrabold tracking-tight text-black">Join your team</h1>
      {loading ? <p className="mt-5 text-sm text-black/55">Checking your invitation...</p> : invitation ? (
        <div className="mt-5 space-y-4">
          <p className="text-sm leading-6 text-black/65">
            You've been invited to join <strong>{invitation.organization_name}</strong> as a <strong className="capitalize">{invitation.role}</strong>.
          </p>
          <div className="rounded-xl bg-black/[0.03] p-4 text-sm">
            <p className="text-black/45">Invitation sent to</p>
            <p className="mt-1 font-semibold text-black">{invitation.email}</p>
            <p className="mt-3 text-xs capitalize text-black/45">Status: {invitation.status}</p>
          </div>
          {invitation.status === "pending" ? sessionStatus === "loading" ? (
            <p className="text-sm text-black/50">Checking your account...</p>
          ) : !session ? (
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                className="inline-flex h-11 items-center rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800">
                Sign in to accept
              </Link>
              <Link href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                className="text-sm font-medium text-teal-700 hover:underline">
                Create an account
              </Link>
            </div>
          ) : session.user?.email?.toLowerCase() !== invitation.email.toLowerCase() ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              You're signed in as {session.user?.email}. Sign in with {invitation.email} to accept this invitation.
            </p>
          ) : (
            <button onClick={accept} disabled={accepting}
              className="h-11 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50">
              {accepting ? "Accepting..." : "Accept invitation"}
            </button>
          ) : (
            <p className="text-sm text-black/55">This invitation is {invitation.status} and can no longer be accepted.</p>
          )}
        </div>
      ) : null}
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <p className="mt-7 text-xs leading-5 text-black/40">Only the email address this invitation was sent to can accept it.</p>
    </div>
  );
}


export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<div className="rounded-[24px] border border-black/10 bg-white p-8 text-sm text-black/55">Loading invitation...</div>}>
      <InvitationContent />
    </Suspense>
  );
}
