import { apiClient } from "./apiClient";
import { DOC } from "@/constants/endpoints";

export async function getDoc(workspaceId) {
  const { data } = await apiClient.get(DOC.get(workspaceId));
  return data; // { success, doc, role }
}

export async function updateDoc(workspaceId, content) {
  const { data } = await apiClient.put(DOC.update(workspaceId), { content });
  return data.doc;
}
