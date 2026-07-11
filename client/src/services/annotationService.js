import { apiClient } from "./apiClient";
import { ANNOTATION } from "@/constants/endpoints";

export async function createAnnotation({ dashboardId, chartId, xPct, yPct, text }) {
  const { data } = await apiClient.post(ANNOTATION.create, { dashboardId, chartId, xPct, yPct, text });
  return data.annotation;
}

export async function listAnnotations(dashboardId) {
  const { data } = await apiClient.get(ANNOTATION.listByDashboard(dashboardId));
  return data.annotations;
}

export async function deleteAnnotation(id) {
  const { data } = await apiClient.delete(ANNOTATION.delete(id));
  return data;
}
