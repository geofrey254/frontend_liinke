"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Skeleton, StateCard, panel } from "../overview/UI";
import { MemberRow } from "./MemberRow";
import type { Member, Permission } from "./types";

export function MemberList({
  members,
  loading,
  isOwner,
  catalog,
  onSavePermissions,
}: {
  members: Member[];
  loading: boolean;
  isOwner: boolean;
  catalog: Permission[];
  onSavePermissions: (userId: number, p: string[]) => Promise<boolean>;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);

  return (
    <section className={`${panel} p-5 md:p-6`}>
      <h3 className="text-xl font-extrabold tracking-tight text-black">
        People in your team
      </h3>
      <p className="mt-1 text-sm text-black/60">
        Everyone with access to this organization.
      </p>

      <div className="mt-5">
        {loading ? (
          <div role="status" className="flex flex-col gap-3">
            <span className="sr-only">Loading team</span>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : members.length === 0 ? (
          <StateCard
            icon={<Users className="h-6 w-6" aria-hidden />}
            title="No team members yet"
            body="Invite your first teammate to start collaborating."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {members.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                canCustomize={isOwner && member.role !== "owner"}
                editing={editingId === member.user_id}
                catalog={catalog}
                onToggleEdit={() =>
                  setEditingId((cur) =>
                    cur === member.user_id ? null : member.user_id,
                  )
                }
                onSave={(p) => onSavePermissions(member.user_id, p)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
