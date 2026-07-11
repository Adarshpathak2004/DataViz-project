import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import * as workspaceService from "@/services/workspaceService";

export const WorkspaceListContext = createContext(null);

// One shared fetch of "workspaces I belong to" for the whole authenticated
// app — the sidebar switcher and the workspace list page both read this
// instead of each firing their own request and drifting out of sync after
// a create/delete.
export function WorkspaceListProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  const [workspaces, setWorkspaces] = useState(null);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const data = await workspaceService.getAllWorkspaces();
      setWorkspaces(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refresh();
    } else {
      setWorkspaces(null);
    }
  }, [isAuthenticated, refresh]);

  const addWorkspace = useCallback((workspace) => {
    setWorkspaces((prev) => [workspace, ...(prev || [])]);
  }, []);

  const removeWorkspace = useCallback((workspaceId) => {
    setWorkspaces((prev) => (prev || []).filter((w) => w._id !== workspaceId));
  }, []);

  return (
    <WorkspaceListContext.Provider
      value={{ workspaces, error, refresh, addWorkspace, removeWorkspace }}
    >
      {children}
    </WorkspaceListContext.Provider>
  );
}
