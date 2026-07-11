import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { WorkspaceListProvider } from "@/context/WorkspaceListContext";
import { WorkspaceRoomProvider } from "@/context/WorkspaceRoomContext";
import { useWorkspaceList } from "@/hooks/useWorkspaceList";
import { useSocket } from "@/hooks/useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { APP_ROUTES } from "@/constants/appRoutes";

// Lives inside both providers (unlike DashboardLayout itself, which renders
// them) so it can consume WorkspaceListContext — redirects out of a
// workspace the instant it's deleted, from whichever sub-page (Overview,
// Datasets, a dashboard editor) the user happens to be on.
function WorkspaceDeletionWatcher() {
  const { workspaceId } = useParams();
  const { socket } = useSocket();
  const { removeWorkspace } = useWorkspaceList();
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket) return;
    const handleDeleted = (payload) => {
      if (payload.workspaceId !== workspaceId) return;
      removeWorkspace(workspaceId);
      toast.error("This workspace was deleted");
      navigate(APP_ROUTES.dashboardHome, { replace: true });
    };
    socket.on(SOCKET_EVENTS.WORKSPACE_DELETED, handleDeleted);
    return () => socket.off(SOCKET_EVENTS.WORKSPACE_DELETED, handleDeleted);
  }, [socket, workspaceId, removeWorkspace, navigate]);

  return null;
}

export function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const { workspaceId } = useParams();

  // Close the mobile slide-over automatically after any navigation.
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  return (
    <WorkspaceListProvider>
      <WorkspaceRoomProvider workspaceId={workspaceId}>
        <WorkspaceDeletionWatcher />
        <div className="flex h-screen overflow-hidden bg-background">
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar onOpenSidebar={() => setIsSidebarOpen(true)} />
            <main className="flex-1 overflow-y-auto">
              <Outlet />
            </main>
          </div>
        </div>
      </WorkspaceRoomProvider>
    </WorkspaceListProvider>
  );
}
