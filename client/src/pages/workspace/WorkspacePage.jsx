import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, LayoutDashboard, LogOut, Plus, Radio, Share2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { CreateDashboardModal } from "@/components/dashboard/CreateDashboardModal";
import { InviteModal } from "@/components/workspace/InviteModal";
import { JoinRequestsPanel } from "@/components/workspace/JoinRequestsPanel";
import { MembersList } from "@/components/workspace/MembersList";
import { useWorkspaceRoom } from "@/hooks/useWorkspaceRoom";
import { useWorkspaceList } from "@/hooks/useWorkspaceList";
import * as workspaceService from "@/services/workspaceService";
import * as dashboardService from "@/services/dashboardService";
import { APP_ROUTES } from "@/constants/appRoutes";
import { ROLES, roleSatisfies } from "@/constants/roles";

const ROLE_BADGE = {
  [ROLES.ADMIN]: "danger",
  [ROLES.EDITOR]: "warning",
  [ROLES.VIEWER]: "default",
};

export default function WorkspacePage() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const { onlineUsers } = useWorkspaceRoom();
  const { removeWorkspace } = useWorkspaceList();

  const [workspace, setWorkspace] = useState(null);
  const [role, setRole] = useState(null);
  const [members, setMembers] = useState([]);
  const [dashboards, setDashboards] = useState([]);
  const [error, setError] = useState(null);
  const [isDashboardModalOpen, setIsDashboardModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [workspaceRes, dashboardList] = await Promise.all([
        workspaceService.getWorkspace(workspaceId),
        dashboardService.listDashboards(workspaceId),
      ]);
      setWorkspace(workspaceRes.workspace);
      setRole(workspaceRes.role);
      setDashboards(dashboardList);

      // A brand-new solo workspace still resolves fine — the creator is
      // always treated as admin even before any WorkspaceMember row exists.
      workspaceService.listMembers(workspaceId).then(setMembers).catch(() => {});
    } catch (err) {
      setError(err.message);
    }
  }, [workspaceId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleLeave = async () => {
    if (!window.confirm(`Leave "${workspace.name}"? You'll need a new invite to rejoin.`)) return;
    setIsLeaving(true);
    try {
      await workspaceService.leaveWorkspace(workspaceId);
      removeWorkspace(workspaceId);
      toast.success("You left the workspace");
      navigate(APP_ROUTES.dashboardHome);
    } catch (err) {
      toast.error(err.message);
      setIsLeaving(false);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (
      !window.confirm(
        `Delete "${workspace.name}"? This permanently deletes every dashboard, dataset, and message in it for all members. This can't be undone.`
      )
    )
      return;
    setIsDeleting(true);
    try {
      await workspaceService.deleteWorkspace(workspaceId);
      removeWorkspace(workspaceId);
      toast.success("Workspace deleted");
      navigate(APP_ROUTES.dashboardHome);
    } catch (err) {
      toast.error(err.message);
      setIsDeleting(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <ErrorState description={error} onRetry={load} />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-6 py-10">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  const isAdmin = role === ROLES.ADMIN;
  const canManage = roleSatisfies(role, ROLES.EDITOR);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link
        to={APP_ROUTES.dashboardHome}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All workspaces
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{workspace.name}</h1>
          {workspace.description && (
            <p className="mt-1 text-sm text-muted-foreground">{workspace.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {role && <Badge variant={ROLE_BADGE[role]}>{role}</Badge>}
          {isAdmin && (
            <Button variant="outline" size="sm" icon={Share2} onClick={() => setIsInviteModalOpen(true)}>
              Invite
            </Button>
          )}
          {isAdmin && (
            <Button
              variant="outline"
              size="sm"
              icon={Trash2}
              isLoading={isDeleting}
              onClick={handleDeleteWorkspace}
              className="text-danger hover:bg-danger-wash"
            >
              Delete
            </Button>
          )}
          {!isAdmin && (
            <Button variant="outline" size="sm" icon={LogOut} isLoading={isLeaving} onClick={handleLeave}>
              Leave
            </Button>
          )}
        </div>
      </div>

      {onlineUsers.length > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-success-wash/40 px-3 py-2">
          <Radio className="size-3.5 text-success" aria-hidden="true" />
          <div className="flex -space-x-2">
            {onlineUsers.slice(0, 5).map((u) => (
              <Avatar key={u.userId} name={u.name} size="sm" className="border-2 border-card" />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {onlineUsers.map((u) => u.name).join(", ")} joined this workspace during this session
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_260px]">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Dashboards</h2>
            {canManage && (
              <Button size="sm" icon={Plus} onClick={() => setIsDashboardModalOpen(true)}>
                New dashboard
              </Button>
            )}
          </div>

          <div className="mt-5">
            {dashboards.length === 0 ? (
              <EmptyState
                icon={LayoutDashboard}
                title="No dashboards yet"
                description={
                  canManage
                    ? "Create a dashboard, then upload a dataset to start charting."
                    : "The workspace admin hasn't created any dashboards yet."
                }
                action={
                  canManage ? (
                    <Button size="sm" icon={Plus} onClick={() => setIsDashboardModalOpen(true)}>
                      New dashboard
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {dashboards.map((dashboard) => (
                  <Link
                    key={dashboard._id}
                    to={APP_ROUTES.dashboardEditor(workspaceId, dashboard._id)}
                    className="rounded-xl border border-border bg-card p-5 shadow-card transition-colors hover:border-border-strong"
                  >
                    <div className="flex size-9 items-center justify-center rounded-lg bg-accent-wash">
                      <LayoutDashboard className="size-4 text-accent" aria-hidden="true" />
                    </div>
                    <p className="mt-4 font-semibold text-foreground">{dashboard.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {dashboard.description || "No description yet"}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          {isAdmin && (
            <JoinRequestsPanel
              workspaceId={workspaceId}
              onResolved={() => workspaceService.listMembers(workspaceId).then(setMembers)}
            />
          )}
          <MembersList
            workspaceId={workspaceId}
            members={members}
            isAdmin={isAdmin}
            onMemberRemoved={(userId) =>
              setMembers((prev) => prev.filter((m) => m.userId !== userId))
            }
          />
        </aside>
      </div>

      {isDashboardModalOpen && (
        <CreateDashboardModal
          workspaceId={workspaceId}
          onClose={() => setIsDashboardModalOpen(false)}
          onCreated={(dashboard) => {
            setIsDashboardModalOpen(false);
            setDashboards((prev) => [dashboard, ...prev]);
            navigate(APP_ROUTES.dashboardEditor(workspaceId, dashboard._id));
          }}
        />
      )}

      {isInviteModalOpen && (
        <InviteModal workspaceId={workspaceId} onClose={() => setIsInviteModalOpen(false)} />
      )}
    </div>
  );
}
