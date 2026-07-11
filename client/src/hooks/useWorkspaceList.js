import { useContext } from "react";
import { WorkspaceListContext } from "@/context/WorkspaceListContext";

export function useWorkspaceList() {
  const ctx = useContext(WorkspaceListContext);
  if (!ctx) throw new Error("useWorkspaceList must be used within a WorkspaceListProvider");
  return ctx;
}
