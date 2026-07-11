import { apiClient } from "./apiClient";
import { CHAT } from "@/constants/endpoints";

export async function getChatHistory(workspaceId) {
  const { data } = await apiClient.get(CHAT.history(workspaceId));
  return data.messages;
}
