"use client";

import { RefreshCw, X } from "lucide-react";
import { StateCard, pillDark } from "../overview/UI";
import { FeedbackBanner } from "./Feedback";
import { InvitationList } from "./InvitationList";
import { InviteForm } from "./InviteForm";
import { MemberList } from "./MemberList";
import { TeamHeader } from "./TeamHeader";
import { useTeam } from "./useTeam";

export default function TeamWorkspace() {
  const team = useTeam();
  const pendingCount = team.invitations.filter(
    (i) => i.status === "pending",
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <TeamHeader
        memberCount={team.members.length}
        pendingCount={pendingCount}
        loading={team.loading}
        onRefresh={() => void team.reload()}
      />

      {team.feedback && (
        <FeedbackBanner {...team.feedback} onDismiss={team.dismissFeedback} />
      )}

      {team.loadError ? (
        <StateCard
          icon={<X className="h-6 w-6" aria-hidden />}
          title="We couldn't load your team"
          body={team.loadError}
        >
          <button
            type="button"
            onClick={() => void team.reload()}
            className={pillDark}
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </button>
        </StateCard>
      ) : (
        <>
          {team.canManageTeam && (
            <InviteForm isOwner={team.isOwner} onInvite={team.invite} />
          )}

          <div
            className={
              team.canManageTeam
                ? "grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]"
                : ""
            }
          >
            <MemberList
              members={team.members}
              loading={team.loading}
              isOwner={team.isOwner}
              catalog={team.permissionCatalog}
              onSavePermissions={team.savePermissions}
            />
            {team.canManageTeam && (
              <InvitationList
                invitations={team.invitations}
                loading={team.loading}
                onResend={team.resend}
                onRevoke={team.revoke}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
