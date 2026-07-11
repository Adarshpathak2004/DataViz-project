import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, UserPlus, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { useSocket } from "@/hooks/useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { ROLES } from "@/constants/roles";
import * as workspaceService from "@/services/workspaceService";

// Admin-only. Pending join requests come from listJoinRequests() on mount,
// then stay live via the same events the activity feed logs — this is the
// one place that turns "someone requested to join" into something
// actionable rather than just a log line.
export function JoinRequestsPanel({ workspaceId, onResolved }) {
  const { socket } = useSocket();
  const [requests, setRequests] = useState(null);
  const [roleByUser, setRoleByUser] = useState({});
  const [busyUserId, setBusyUserId] = useState(null);

  useEffect(() => {
    workspaceService
      .listJoinRequests(workspaceId)
      .then(setRequests)
      .catch(() => setRequests([]));
  }, [workspaceId]);

  useEffect(() => {
    if (!socket) return;

    const handleJoinRequest = (payload) => {
      setRequests((prev) => [
        ...(prev || []),
        {
          memberId: payload.memberId,
          userId: payload.userId,
          name: payload.userName,
          email: payload.userEmail,
          invitedAt: new Date().toISOString(),
        },
      ]);
    };
    const handleResolved = ({ userId }) => {
      setRequests((prev) => (prev || []).filter((r) => r.userId !== userId));
    };

    socket.on(SOCKET_EVENTS.WORKSPACE_JOIN_REQUEST, handleJoinRequest);
    socket.on(SOCKET_EVENTS.WORKSPACE_MEMBERSHIP_RESOLVED, handleResolved);
    return () => {
      socket.off(SOCKET_EVENTS.WORKSPACE_JOIN_REQUEST, handleJoinRequest);
      socket.off(SOCKET_EVENTS.WORKSPACE_MEMBERSHIP_RESOLVED, handleResolved);
    };
  }, [socket]);

  const respond = async (userId, action) => {
    setBusyUserId(userId);
    try {
      await workspaceService.respondToJoinRequest(workspaceId, userId, {
        action,
        role: action === "approve" ? roleByUser[userId] || ROLES.VIEWER : undefined,
      });
      setRequests((prev) => (prev || []).filter((r) => r.userId !== userId));
      toast.success(action === "approve" ? "Member approved" : "Request rejected");
      onResolved?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyUserId(null);
    }
  };

  if (!requests || requests.length === 0) return null;

  return (
    <div>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <UserPlus className="size-4" aria-hidden="true" />
        Join requests
      </h2>
      <Card className="mt-2 divide-y divide-border">
        {requests.map((request) => (
          <div key={request.userId} className="p-3">
            <div className="flex items-center gap-2.5">
              <Avatar name={request.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{request.name}</p>
                <p className="truncate text-xs text-muted-foreground">{request.email}</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5">
              <select
                value={roleByUser[request.userId] || ROLES.VIEWER}
                onChange={(e) =>
                  setRoleByUser((prev) => ({ ...prev, [request.userId]: e.target.value }))
                }
                className="h-8 flex-1 rounded-lg border border-border bg-background-subtle px-2 text-xs text-foreground"
              >
                <option value={ROLES.VIEWER}>Viewer</option>
                <option value={ROLES.EDITOR}>Editor</option>
              </select>
              <button
                type="button"
                disabled={busyUserId === request.userId}
                onClick={() => respond(request.userId, "approve")}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-success hover:bg-success-wash disabled:opacity-50"
                aria-label="Approve"
                title="Approve"
              >
                <Check className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={busyUserId === request.userId}
                onClick={() => respond(request.userId, "reject")}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-danger hover:bg-danger-wash disabled:opacity-50"
                aria-label="Reject"
                title="Reject"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
