"use client";

import { useCallback, useEffect, useState } from "react";
import type { Invitation, InviteRole, Member, Permission } from "./types";

type Feedback = { tone: "success" | "error"; message: string } | null;

async function request<T = unknown>(
  url: string,
  init: RequestInit | undefined,
  fallback: string,
): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error ?? fallback);
  return body as T;
}

const json = (method: string, payload: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

/** All team data + actions, so the UI components stay presentational. */
export function useTeam() {
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [permissionCatalog, setPermissionCatalog] = useState<Permission[]>([]);
  const [isOwner, setIsOwner] = useState(false);
  const [canManageTeam, setCanManageTeam] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [m, org, perms] = await Promise.all([
        request<{ data?: Member[] }>(
          "/api/team-members",
          undefined,
          "Could not load team members.",
        ),
        request<{ data?: { membership?: { role?: string; effective_permissions?: string[] } } }>(
          "/api/organization/me",
          undefined,
          "Could not load organization.",
        ),
        request<{ permissions?: Permission[] }>(
          "/api/organization/permissions",
          undefined,
          "",
        ).catch(() => ({ permissions: [] as Permission[] })),
      ]);
      const membership = org.data?.membership;
      const manage = (membership?.effective_permissions ?? []).includes(
        "manage_team",
      );
      setIsOwner(membership?.role === "owner");
      setCanManageTeam(manage);
      setMembers(m.data ?? []);
      setPermissionCatalog(perms.permissions ?? []);

      if (manage) {
        const inv = await request<{ data?: Invitation[] }>(
          "/api/team-invitations",
          undefined,
          "Could not load invitations.",
        );
        setInvitations(inv.data ?? []);
      } else {
        setInvitations([]);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Unable to load your team.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Runs a mutation, reports the outcome, then refreshes. Returns success. */
  async function run(
    action: () => Promise<unknown>,
    success: string,
    fallback: string,
  ) {
    setFeedback(null);
    try {
      await action();
      setFeedback({ tone: "success", message: success });
      await load();
      return true;
    } catch (err) {
      setFeedback({
        tone: "error",
        message: err instanceof Error ? err.message : fallback,
      });
      return false;
    }
  }

  const invite = (email: string, role: InviteRole) =>
    run(
      () =>
        request(
          "/api/team-invitations",
          json("POST", { email, role }),
          "Could not send invitation.",
        ),
      `Invitation sent to ${email}.`,
      "Could not send invitation.",
    );

  const resend = (id: number) =>
    run(
      () =>
        request(
          `/api/team-invitations/${id}/resend`,
          { method: "POST" },
          "Could not resend invitation.",
        ),
      "Invitation email resent.",
      "Could not resend invitation.",
    );

  const revoke = (id: number) =>
    run(
      () =>
        request(
          `/api/team-invitations/${id}`,
          { method: "DELETE" },
          "Could not revoke invitation.",
        ),
      "Invitation revoked.",
      "Could not revoke invitation.",
    );

  const savePermissions = (userId: number, permissions: string[]) =>
    run(
      () =>
        request(
          `/api/team-members/${userId}/permissions`,
          json("PATCH", { permissions }),
          "Could not update permissions.",
        ),
      "Member permissions updated.",
      "Could not update permissions.",
    );

  return {
    members,
    invitations,
    permissionCatalog,
    isOwner,
    canManageTeam,
    loading,
    loadError,
    feedback,
    dismissFeedback: () => setFeedback(null),
    reload: load,
    invite,
    resend,
    revoke,
    savePermissions,
  };
}
