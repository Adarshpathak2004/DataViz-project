import { apiClient } from "./apiClient";
import { WORKSPACE } from "@/constants/endpoints";

export async function createWorkspace({ name, description }) {
  const { data } = await apiClient.post(WORKSPACE.create, { name, description });
  return data; // the workspace document itself (no wrapper)
}

export async function getWorkspace(workspaceId) {
  const { data } = await apiClient.get(WORKSPACE.get(workspaceId));
  return data; // { message, workspace, role }
}

export async function getAllWorkspaces() {
  const { data } = await apiClient.get(WORKSPACE.getAll);
  return data.workspaces;
}

export async function deleteWorkspace(workspaceId) {
  const { data } = await apiClient.delete(WORKSPACE.delete(workspaceId));
  return data;
}

export async function getInviteInfo(token) {
  const { data } = await apiClient.get(WORKSPACE.inviteInfo(token));
  return data; // { success, workspaceId, workspaceName }
}

export async function joinViaInvite(token) {
  const { data } = await apiClient.post(WORKSPACE.joinViaInvite(token));
  return data; // { success, status: 'pending'|'approved', role?, workspaceId }
}

export async function createInvite(workspaceId) {
  const { data } = await apiClient.post(WORKSPACE.createInvite(workspaceId));
  return data; // { success, token, inviteLink }
}

export async function listMembers(workspaceId) {
  const { data } = await apiClient.get(WORKSPACE.members(workspaceId));
  return data.members;
}

export async function listJoinRequests(workspaceId) {
  const { data } = await apiClient.get(WORKSPACE.joinRequests(workspaceId));
  return data.requests;
}

export async function respondToJoinRequest(workspaceId, userId, { action, role }) {
  const { data } = await apiClient.post(WORKSPACE.respondToRequest(workspaceId, userId), {
    action,
    role,
  });
  return data;
}

export async function getMyRole(workspaceId, userId) {
  const { data } = await apiClient.get(WORKSPACE.myRole(workspaceId, userId));
  return data.role;
}

export async function leaveWorkspace(workspaceId) {
  const { data } = await apiClient.post(WORKSPACE.leave(workspaceId));
  return data;
}

export async function removeMember(workspaceId, userId) {
  const { data } = await apiClient.delete(WORKSPACE.removeMember(workspaceId, userId));
  return data;
}
