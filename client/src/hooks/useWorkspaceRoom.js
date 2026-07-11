import { useContext } from "react";
import { WorkspaceRoomContext } from "@/context/WorkspaceRoomContext";

// Reads the presence/activity state owned by the single WorkspaceRoomProvider
// mounted in DashboardLayout — see that file for why this can't each own its
// own join/leave lifecycle.
export function useWorkspaceRoom() {
  return useContext(WorkspaceRoomContext);
}
