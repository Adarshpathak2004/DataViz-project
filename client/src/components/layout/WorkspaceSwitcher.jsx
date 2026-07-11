import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronsUpDown, LayoutGrid, Plus } from "lucide-react";
import { useWorkspaceList } from "@/hooks/useWorkspaceList";
import { useClickOutside } from "@/hooks/useClickOutside";
import { CreateWorkspaceModal } from "@/components/workspace/CreateWorkspaceModal";
import { APP_ROUTES } from "@/constants/appRoutes";

export function WorkspaceSwitcher() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const { workspaces, addWorkspace } = useWorkspaceList();
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const current = workspaces?.find((w) => w._id === workspaceId);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-left transition-colors hover:bg-card-hover"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-wash">
          <LayoutGrid className="size-4 text-primary" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-foreground">
            {current ? current.name : "All workspaces"}
          </span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-faint-foreground" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-40 mt-2 w-full min-w-[220px] rounded-xl border border-border bg-card p-1.5 shadow-popover">
          <div className="max-h-64 overflow-y-auto scrollbar-thin">
            {(workspaces || []).map((workspace) => (
              <button
                key={workspace._id}
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate(APP_ROUTES.workspace(workspace._id));
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-foreground hover:bg-muted"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary-wash text-xs font-semibold text-primary">
                  {workspace.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="truncate">{workspace.name}</span>
              </button>
            ))}
            {workspaces && workspaces.length === 0 && (
              <p className="px-2.5 py-2 text-sm text-muted-foreground">No workspaces yet</p>
            )}
          </div>
          <div className="mt-1 border-t border-border pt-1">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsModalOpen(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-primary hover:bg-primary-wash"
            >
              <Plus className="size-4" aria-hidden="true" />
              New workspace
            </button>
          </div>
        </div>
      )}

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
