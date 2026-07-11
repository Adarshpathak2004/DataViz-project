import { useState } from "react";
import toast from "react-hot-toast";
import { UserMinus, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { ROLES } from "@/constants/roles";
import * as workspaceService from "@/services/workspaceService";

const ROLE_BADGE = {
  [ROLES.ADMIN]: "danger",
  [ROLES.EDITOR]: "warning",
  [ROLES.VIEWER]: "default",
};

export function MembersList({ workspaceId, members, isAdmin, onMemberRemoved }) {
  const [busyUserId, setBusyUserId] = useState(null);

  const handleRemove = async (member) => {
    if (!window.confirm(`Remove ${member.name} from this workspace?`)) return;
    setBusyUserId(member.userId);
    try {
      await workspaceService.removeMember(workspaceId, member.userId);
      toast.success(`${member.name} removed`);
      onMemberRemoved?.(member.userId);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Users className="size-4" aria-hidden="true" />
        Members
      </h2>
      <Card className="mt-2 divide-y divide-border">
        {members.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">Loading members…</p>
        ) : (
          members.map((member) => (
            <div key={member.userId} className="flex items-center gap-3 p-3">
              <Avatar name={member.name} src={member.profilePicture} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{member.name}</p>
                <p className="truncate text-xs text-muted-foreground">{member.email}</p>
              </div>
              <Badge variant={ROLE_BADGE[member.role]}>{member.role}</Badge>
              {isAdmin && member.role !== ROLES.ADMIN && (
                <button
                  type="button"
                  disabled={busyUserId === member.userId}
                  onClick={() => handleRemove(member)}
                  className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-danger-wash hover:text-danger disabled:opacity-50"
                  aria-label={`Remove ${member.name}`}
                  title="Remove from workspace"
                >
                  <UserMinus className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
