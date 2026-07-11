// Mirrors the live backend exactly (see server/routes/*). Auth is mounted at
// the app root, not under /api — every other resource lives under /api/*.
// Keep this file as the single source of truth for path strings; nothing
// else in the app should hardcode a route string.

export const AUTH = {
  register: "/register",
  login: "/login",
  logout: "/logout",
  me: "/me",
  updateProfile: "/me",
  changePassword: "/me/password",
  uploadAvatar: "/me/avatar",
  googleStart: "/auth/google",
};

export const WORKSPACE = {
  create: "/api/workspace/create",
  get: (workspaceId) => `/api/workspace/get/${workspaceId}`,
  getAll: "/api/workspace/getall",
  delete: (workspaceId) => `/api/workspace/delete/${workspaceId}`,
  inviteInfo: (token) => `/api/workspace/invite/${token}`,
  joinViaInvite: (token) => `/api/workspace/invite/${token}/join`,
  createInvite: (workspaceId) => `/api/workspace/${workspaceId}/invite`,
  members: (workspaceId) => `/api/workspace/${workspaceId}/members`,
  joinRequests: (workspaceId) => `/api/workspace/${workspaceId}/join-requests`,
  respondToRequest: (workspaceId, userId) =>
    `/api/workspace/${workspaceId}/members/${userId}/respond`,
  myRole: (workspaceId, userId) => `/api/workspace/${workspaceId}/my-role/${userId}`,
  leave: (workspaceId) => `/api/workspace/${workspaceId}/leave`,
  removeMember: (workspaceId, userId) => `/api/workspace/${workspaceId}/members/${userId}`,
};

export const DASHBOARD = {
  create: (workspaceId) => `/api/dashboard/create/${workspaceId}`,
  listByWorkspace: (workspaceId) => `/api/dashboard/getdashboard/workspace/${workspaceId}`,
  getById: (dashboardId) => `/api/dashboard/getdashboard/single/${dashboardId}`,
  update: (dashboardId) => `/api/dashboard/updatedashboard/${dashboardId}`,
  delete: (dashboardId) => `/api/dashboard/deletedashboard/${dashboardId}`,
  versions: (dashboardId) => `/api/dashboard/getdashboardversion/${dashboardId}`,
  restore: (dashboardId, versionId) => `/api/dashboard/restore/${dashboardId}/${versionId}`,
  share: (dashboardId) => `/api/dashboard/share/${dashboardId}`,
  unshare: (dashboardId) => `/api/dashboard/unshare/${dashboardId}`,
  getShared: (token) => `/api/dashboard/share/${token}`,
};

export const CHART = {
  create: (dashboardId, datasetId) => `/api/chart/create/${dashboardId}/${datasetId}`,
  getById: (chartId) => `/api/chart/get/${chartId}`,
  listByDashboard: (dashboardId) => `/api/chart/getcharts/${dashboardId}`,
  update: (dashboardId, chartId) => `/api/chart/update/${dashboardId}/${chartId}`,
  delete: (dashboardId, chartId) => `/api/chart/delete/${dashboardId}/${chartId}`,
};

export const DATASET = {
  upload: (workspaceId) => `/api/dataset/upload/${workspaceId}`,
  listByWorkspace: (workspaceId) => `/api/dataset/workspace/${workspaceId}`,
  getById: (datasetId) => `/api/dataset/dataset/${datasetId}`,
  delete: (datasetId) => `/api/dataset/delete/${datasetId}`,
  rename: (datasetId) => `/api/dataset/rename/${datasetId}`,
};

export const DOC = {
  get: (workspaceId) => `/api/docs/${workspaceId}`,
  update: (workspaceId) => `/api/docs/${workspaceId}`,
};

export const CHAT = {
  history: (workspaceId) => `/api/chat/${workspaceId}`,
};

export const ANNOTATION = {
  create: "/api/annotations",
  listByDashboard: (dashboardId) => `/api/annotations?dashboardId=${dashboardId}`,
  delete: (id) => `/api/annotations/${id}`,
};
