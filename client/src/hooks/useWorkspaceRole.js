import { useEffect, useState } from "react";
import * as workspaceService from "@/services/workspaceService";

// Resolves the current user's role in a workspace for chrome that lives
// outside any single page (TopBar's chat widget) — page components like
// WorkspacePage/DashboardEditorPage already fetch their own copy alongside
// the rest of their data, so this is only for call sites that don't.
export function useWorkspaceRole(workspaceId) {
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (!workspaceId) {
      setRole(null);
      return;
    }
    let cancelled = false;
    workspaceService
      .getWorkspace(workspaceId)
      .then((res) => {
        if (!cancelled) setRole(res.role);
      })
      .catch(() => {
        if (!cancelled) setRole(null);
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  return role;
}
