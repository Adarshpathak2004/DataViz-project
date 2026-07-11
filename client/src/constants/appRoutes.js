// Each builder doubles as the <Route path> pattern when called with no
// arguments (falls back to ":paramName"), so AppRoutes.jsx and every
// <Link to={...}> share one source of truth for these paths.
export const APP_ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  join: (token) => `/join/${token ?? ":token"}`,
  share: (token) => `/share/${token ?? ":token"}`,
  dashboardHome: "/app",
  workspace: (workspaceId) => `/app/workspaces/${workspaceId ?? ":workspaceId"}`,
  dashboardEditor: (workspaceId, dashboardId) =>
    `/app/workspaces/${workspaceId ?? ":workspaceId"}/dashboards/${dashboardId ?? ":dashboardId"}`,
  datasets: (workspaceId) => `/app/workspaces/${workspaceId ?? ":workspaceId"}/datasets`,
  profile: "/app/profile",
  settings: "/app/settings",
};
