import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutGrid, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { CreateWorkspaceModal } from "@/components/workspace/CreateWorkspaceModal";
import { useWorkspaceList } from "@/hooks/useWorkspaceList";
import { APP_ROUTES } from "@/constants/appRoutes";

export default function DashboardHomePage() {
  const { workspaces, error, refresh, addWorkspace } = useWorkspaceList();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Your workspaces</h1>
        <Button icon={Plus} onClick={() => setIsModalOpen(true)}>
          New workspace
        </Button>
      </div>

      <div className="mt-8">
        {workspaces === null && !error && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        )}

        {error && <ErrorState description={error} onRetry={refresh} />}

        {workspaces && workspaces.length === 0 && (
          <EmptyState
            icon={LayoutGrid}
            title="No workspaces yet"
            description="Create your first workspace to start uploading datasets and building dashboards."
            action={
              <Button size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
                New workspace
              </Button>
            }
          />
        )}

        {workspaces && workspaces.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workspaces.map((workspace) => (
              <Link
                key={workspace._id}
                to={APP_ROUTES.workspace(workspace._id)}
                className="rounded-xl border border-border bg-card p-5 shadow-card transition-colors hover:border-border-strong"
              >
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary-wash">
                  <LayoutGrid className="size-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-4 font-semibold text-foreground">{workspace.name}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {workspace.description || "No description yet"}
                </p>
                <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="size-3.5" aria-hidden="true" />
                  {workspace.members?.length || 1} member
                  {(workspace.members?.length || 1) === 1 ? "" : "s"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <CreateWorkspaceModal
          onClose={() => setIsModalOpen(false)}
          onCreated={(workspace) => {
            setIsModalOpen(false);
            addWorkspace(workspace);
            navigate(APP_ROUTES.workspace(workspace._id));
          }}
        />
      )}
    </div>
  );
}
