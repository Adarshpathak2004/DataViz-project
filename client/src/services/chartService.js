import { apiClient } from "./apiClient";
import { CHART } from "@/constants/endpoints";

// This is the standalone Chart collection (one dataset + one x/y pair per
// chart) — distinct from the free-form chart blobs stored inline on
// Dashboard.charts. See the backend audit for why both exist.

export async function createChart(dashboardId, datasetId, { title, chartType, xaxis, yaxis }) {
  const { data } = await apiClient.post(CHART.create(dashboardId, datasetId), {
    title,
    chartType,
    xaxis,
    yaxis,
  });
  return data.chart;
}

export async function getChart(chartId) {
  const { data } = await apiClient.get(CHART.getById(chartId));
  return data.chart;
}

export async function listChartsByDashboard(dashboardId) {
  const { data } = await apiClient.get(CHART.listByDashboard(dashboardId));
  return data.charts;
}

export async function updateChart(dashboardId, chartId, updates) {
  const { data } = await apiClient.put(CHART.update(dashboardId, chartId), updates);
  return data.chart;
}

export async function deleteChart(dashboardId, chartId) {
  const { data } = await apiClient.delete(CHART.delete(dashboardId, chartId));
  return data;
}
