import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, History, LayoutDashboard, Plus, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { ChartEditorModal } from "@/components/dashboard/ChartEditorModal";
import { VersionHistoryPanel } from "@/components/dashboard/VersionHistoryPanel";
import { ShareModal } from "@/components/dashboard/ShareModal";
import { useSocket } from "@/hooks/useSocket";
import { useDashboardRoom } from "@/hooks/useDashboardRoom";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import * as dashboardService from "@/services/dashboardService";
import * as datasetService from "@/services/datasetService";
import * as workspaceService from "@/services/workspaceService";
import * as annotationService from "@/services/annotationService";
import { APP_ROUTES } from "@/constants/appRoutes";
import { ROLES, roleSatisfies } from "@/constants/roles";

export default function DashboardEditorPage() {
  const { workspaceId, dashboardId } = useParams();
  const { socket } = useSocket();
  const { editingByChartId, startEditing, stopEditing } = useDashboardRoom(dashboardId);

  const [dashboard, setDashboard] = useState(null);
  const [datasets, setDatasets] = useState(null);
  const [role, setRole] = useState(null);
  const [annotations, setAnnotations] = useState([]);
  const [error, setError] = useState(null);
  const [editingChart, setEditingChart] = useState(undefined); // undefined = closed, null = new, object = editing
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // One entry per dataset actually referenced by a chart, not one per
  // chart — several charts commonly plot the same uploaded file.
  const [datasetRows, setDatasetRows] = useState({});
  const [datasetErrors, setDatasetErrors] = useState({});

  const load = useCallback(async () => {
    setError(null);
    try {
      const [dashboardData, datasetList, workspaceRes, annotationList] = await Promise.all([
        dashboardService.getDashboard(dashboardId),
        datasetService.listDatasets(workspaceId),
        workspaceService.getWorkspace(workspaceId),
        annotationService.listAnnotations(dashboardId),
      ]);
      setDashboard(dashboardData);
      setDatasets(datasetList);
      setRole(workspaceRes.role);
      setAnnotations(annotationList);
    } catch (err) {
      setError(err.message);
    }
  }, [dashboardId, workspaceId]);

  useEffect(() => {
    load();
  }, [load]);

  const loadDatasetRows = useCallback(async (datasetId) => {
    setDatasetErrors((prev) => ({ ...prev, [datasetId]: null }));
    try {
      const dataset = await datasetService.getDataset(datasetId);
      setDatasetRows((prev) => ({ ...prev, [datasetId]: dataset.parsedData }));
    } catch (err) {
      setDatasetErrors((prev) => ({ ...prev, [datasetId]: err.message }));
    }
  }, []);

  // Fetch each dataset referenced by the current charts exactly once —
  // charts added later that reuse an already-loaded dataset don't refetch.
  useEffect(() => {
    const datasetIds = new Set((dashboard?.charts || []).map((c) => c.datasetId).filter(Boolean));
    for (const datasetId of datasetIds) {
      if (!(datasetId in datasetRows)) {
        loadDatasetRows(datasetId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dashboard?.charts, loadDatasetRows]);

  // Another tab/teammate saving this dashboard broadcasts the full charts
  // array — applying it here is what makes chart edits show up live without
  // a refresh. Re-applying our own save is harmless since it's a full
  // replace, not an append.
  useEffect(() => {
    if (!socket) return;
    const handleUpdated = (payload) => {
      if (payload.dashboardId !== dashboardId) return;
      setDashboard((prev) => (prev ? { ...prev, charts: payload.charts } : prev));
    };
    socket.on(SOCKET_EVENTS.DASHBOARD_UPDATED, handleUpdated);
    return () => socket.off(SOCKET_EVENTS.DASHBOARD_UPDATED, handleUpdated);
  }, [socket, dashboardId]);

  useEffect(() => {
    if (!socket) return;
    const handleAdded = (annotation) => {
      if (annotation.dashboardId !== dashboardId) return;
      setAnnotations((prev) => (prev.some((a) => a._id === annotation._id) ? prev : [...prev, annotation]));
    };
    const handleDeleted = ({ id }) => {
      setAnnotations((prev) => prev.filter((a) => a._id !== id));
    };
    socket.on(SOCKET_EVENTS.ANNOTATION_ADDED, handleAdded);
    socket.on(SOCKET_EVENTS.ANNOTATION_DELETED, handleDeleted);
    return () => {
      socket.off(SOCKET_EVENTS.ANNOTATION_ADDED, handleAdded);
      socket.off(SOCKET_EVENTS.ANNOTATION_DELETED, handleDeleted);
    };
  }, [socket, dashboardId]);

  const datasetNameById = useMemo(() => {
    const map = new Map();
    (datasets || []).forEach((d) => map.set(d.id, d.name));
    return map;
  }, [datasets]);

  const annotationsByChartId = useMemo(() => {
    const map = new Map();
    annotations.forEach((a) => {
      if (!map.has(a.chartId)) map.set(a.chartId, []);
      map.get(a.chartId).push(a);
    });
    return map;
  }, [annotations]);

  const canAnnotate = roleSatisfies(role, ROLES.EDITOR);
  const canManage = roleSatisfies(role, ROLES.EDITOR);

  const handleAddAnnotation = async (chartId, { xPct, yPct, text }) => {
    try {
      const annotation = await annotationService.createAnnotation({ dashboardId, chartId, xPct, yPct, text });
      // Deduped: io.to() echoes this back to our own socket too (see the
      // matching dataset-upload race this same pattern fixed earlier), so
      // this and the socket handler below must agree on "already have it".
      setAnnotations((prev) => (prev.some((a) => a._id === annotation._id) ? prev : [...prev, annotation]));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAnnotation = async (id) => {
    try {
      await annotationService.deleteAnnotation(id);
      setAnnotations((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const persistCharts = async (nextCharts) => {
    try {
      await dashboardService.updateDashboard(dashboardId, { charts: nextCharts, saveVersion: true });
      setDashboard((prev) => ({ ...prev, charts: nextCharts }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveChart = (chart) => {
    const existing = dashboard.charts || [];
    const isEdit = existing.some((c) => c.id === chart.id);
    const next = isEdit ? existing.map((c) => (c.id === chart.id ? chart : c)) : [...existing, chart];
    persistCharts(next);
    toast.success(isEdit ? "Chart updated" : "Chart added");
    if (isEdit) stopEditing(chart.id);
    setEditingChart(undefined);
  };

  const handleDeleteChart = (chartId) => {
    if (!window.confirm("Delete this chart?")) return;
    const next = (dashboard.charts || []).filter((c) => c.id !== chartId);
    persistCharts(next);
    toast.success("Chart deleted");
  };

  const handleStartEdit = (chart) => {
    startEditing(chart.id);
    setEditingChart(chart);
  };

  const handleCloseModal = () => {
    if (editingChart) stopEditing(editingChart.id);
    setEditingChart(undefined);
  };

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <ErrorState description={error} onRetry={load} />
      </div>
    );
  }

  if (!dashboard || !datasets) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-6 py-10">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const charts = dashboard.charts || [];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link
        to={APP_ROUTES.workspace(workspaceId)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to workspace
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{dashboard.name}</h1>
          {dashboard.description && (
            <p className="mt-1 text-sm text-muted-foreground">{dashboard.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {canManage && (
            <Button variant="outline" icon={Share2} onClick={() => setIsShareOpen(true)}>
              Share
            </Button>
          )}
          <Button variant="outline" icon={History} onClick={() => setIsHistoryOpen(true)}>
            History
          </Button>
          {canManage && datasets.length > 0 && (
            <Button icon={Plus} onClick={() => setEditingChart(null)}>
              Add chart
            </Button>
          )}
        </div>
      </div>

      <div className="mt-8">
        {datasets.length === 0 ? (
          <EmptyState
            icon={LayoutDashboard}
            title="Upload a dataset first"
            description="Charts need data to draw from — upload a CSV, Excel, or JSON file in this workspace's Datasets page, then come back here."
            action={
              <Link to={APP_ROUTES.datasets(workspaceId)} className="text-sm font-medium text-primary hover:underline">
                Go to Datasets →
              </Link>
            }
          />
        ) : charts.length === 0 ? (
          <EmptyState
            icon={LayoutDashboard}
            title="No charts on this dashboard yet"
            description={
              canManage
                ? "Add a chart and point it at one of your uploaded datasets."
                : "The workspace admin hasn't added any charts yet."
            }
            action={
              canManage ? (
                <Button size="sm" icon={Plus} onClick={() => setEditingChart(null)}>
                  Add chart
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {charts.map((chart) => (
              <ChartCard
                key={chart.id}
                chart={chart}
                datasetName={datasetNameById.get(chart.datasetId) || "Unknown dataset"}
                rows={datasetRows[chart.datasetId]}
                error={datasetErrors[chart.datasetId]}
                onRefresh={loadDatasetRows}
                lockedBy={editingByChartId[chart.id]}
                annotations={annotationsByChartId.get(chart.id)}
                canAnnotate={canAnnotate}
                canManage={canManage}
                onEdit={handleStartEdit}
                onDelete={handleDeleteChart}
                onAddAnnotation={handleAddAnnotation}
                onDeleteAnnotation={handleDeleteAnnotation}
              />
            ))}
          </div>
        )}
      </div>

      {editingChart !== undefined && (
        <ChartEditorModal
          datasets={datasets}
          initialChart={editingChart}
          onClose={handleCloseModal}
          onSave={handleSaveChart}
        />
      )}

      {isHistoryOpen && (
        <VersionHistoryPanel
          dashboardId={dashboardId}
          canRestore={roleSatisfies(role, ROLES.EDITOR)}
          onClose={() => setIsHistoryOpen(false)}
          onRestored={(restoredCharts) =>
            setDashboard((prev) => (prev ? { ...prev, charts: restoredCharts } : prev))
          }
        />
      )}

      {isShareOpen && (
        <ShareModal
          dashboardId={dashboardId}
          dashboard={dashboard}
          onClose={() => setIsShareOpen(false)}
          onUpdated={(patch) => setDashboard((prev) => (prev ? { ...prev, ...patch } : prev))}
        />
      )}
    </div>
  );
}
