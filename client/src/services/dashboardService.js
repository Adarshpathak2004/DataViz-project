import { apiClient } from "./apiClient";
import { DASHBOARD } from "@/constants/endpoints";

export async function createDashboard(workspaceId, { name, description }) {
  const { data } = await apiClient.post(DASHBOARD.create(workspaceId), { name, description });
  return data.dashboard;
}

export async function listDashboards(workspaceId) {
  const { data } = await apiClient.get(DASHBOARD.listByWorkspace(workspaceId));
  return data.dashboards;
}

export async function getDashboard(dashboardId) {
  const { data } = await apiClient.get(DASHBOARD.getById(dashboardId));
  return data.dashboard;
}

export async function updateDashboard(dashboardId, { name, description, charts, saveVersion }) {
  const { data } = await apiClient.put(DASHBOARD.update(dashboardId), {
    name,
    description,
    charts,
    saveVersion,
  });
  return data.dashboard;
}

export async function deleteDashboard(dashboardId) {
  const { data } = await apiClient.delete(DASHBOARD.delete(dashboardId));
  return data;
}

export async function getDashboardVersions(dashboardId) {
  const { data } = await apiClient.get(DASHBOARD.versions(dashboardId));
  return data.versions;
}

export async function restoreDashboardVersion(dashboardId, versionId) {
  const { data } = await apiClient.post(DASHBOARD.restore(dashboardId, versionId));
  return data.dashboard;
}

export async function shareDashboard(dashboardId) {
  const { data } = await apiClient.post(DASHBOARD.share(dashboardId));
  return data; // { isPublic, shareToken, shareUrl }
}

export async function unshareDashboard(dashboardId) {
  const { data } = await apiClient.post(DASHBOARD.unshare(dashboardId));
  return data; // { isPublic }
}

// Public — no auth header needed, but apiClient sends one anyway if the
// viewer happens to be logged in; the backend ignores it for this route.
export async function getSharedDashboard(token) {
  const { data } = await apiClient.get(DASHBOARD.getShared(token));
  return {
    dashboard: data.dashboard,
    // The backend selects raw Dataset fields here rather than going through
    // the normal dataset service, so the ParsedData casing quirk (see
    // utils/normalize.js) needs the same one-time fix-up at this boundary.
    datasets: data.datasets.map((d) => ({
      id: d._id,
      name: d.name,
      columns: d.columns || [],
      parsedData: d.ParsedData || [],
      rowCount: d.rowCount,
    })),
  };
}
