import { useRef, useState } from "react";
import {
  Download,
  Expand,
  Lock,
  MapPin,
  Minimize2,
  MoreVertical,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { ChartRenderer } from "@/components/charts/ChartRenderer";
import { AnnotationLayer } from "@/components/collaboration/AnnotationLayer";
import { useClickOutside } from "@/hooks/useClickOutside";
import { buildChartData } from "@/utils/chartData";
import { downloadChartAsPng } from "@/utils/exportChart";
import { cn } from "@/utils/cn";

// rows/error are owned by DashboardEditorPage (one fetch per unique
// dataset, shared across every chart that references it) rather than each
// card fetching independently — several charts on the same dataset used to
// mean several redundant network round-trips for identical data.
export function ChartCard({
  chart,
  datasetName,
  rows,
  error,
  onRefresh,
  lockedBy,
  annotations,
  canAnnotate,
  canManage,
  onEdit,
  onDelete,
  onAddAnnotation,
  onDeleteAnnotation,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAnnotating, setIsAnnotating] = useState(false);
  const menuRef = useRef(null);
  const chartAreaRef = useRef(null);

  useClickOutside(menuRef, () => setIsMenuOpen(false), isMenuOpen);

  const data = rows ? buildChartData(chart, rows) : null;

  const handleDownload = () => {
    const svgEl = chartAreaRef.current?.querySelector(".recharts-wrapper > svg.recharts-surface");
    if (!svgEl) return;
    const cardEl = chartAreaRef.current.closest(".bg-card") || chartAreaRef.current;
    const background = getComputedStyle(cardEl).backgroundColor;
    downloadChartAsPng(svgEl, `${chart.title.replace(/\s+/g, "_")}.png`, background);
  };

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{chart.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            {datasetName} · {chart.chartType}
          </p>
          {lockedBy && (
            <Badge variant="warning" className="mt-1.5">
              <Lock className="size-3" aria-hidden="true" />
              {lockedBy} is editing
            </Badge>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {canAnnotate && (
            <button
              type="button"
              onClick={() => setIsAnnotating((v) => !v)}
              className={cn(
                "flex size-7 items-center justify-center rounded-lg hover:bg-muted",
                isAnnotating ? "text-warning" : "text-muted-foreground hover:text-foreground"
              )}
              aria-label={isAnnotating ? "Stop adding notes" : "Add a note to this chart"}
              title={isAnnotating ? "Click the chart to pin a note — click again to stop" : "Add a note"}
              aria-pressed={isAnnotating}
            >
              <MapPin className="size-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Expand className="size-4" />}
          </button>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((v) => !v)}
              className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Chart options"
            >
              <MoreVertical className="size-4" />
            </button>
            {isMenuOpen && (
              <div className="absolute right-0 top-full z-10 mt-1 w-40 rounded-lg border border-border bg-card p-1 shadow-popover">
                <MenuItem
                  icon={RefreshCw}
                  label="Refresh"
                  onClick={() => {
                    onRefresh(chart.datasetId);
                    setIsMenuOpen(false);
                  }}
                />
                <MenuItem icon={Download} label="Download as PNG" onClick={() => { handleDownload(); setIsMenuOpen(false); }} />
                {canManage && (
                  <>
                    <MenuItem
                      icon={Pencil}
                      label="Edit"
                      disabled={Boolean(lockedBy)}
                      onClick={() => { onEdit(chart); setIsMenuOpen(false); }}
                    />
                    <MenuItem
                      icon={Trash2}
                      label="Delete"
                      danger
                      disabled={Boolean(lockedBy)}
                      onClick={() => { setIsMenuOpen(false); onDelete(chart.id); }}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div ref={chartAreaRef} className="relative mt-3">
        {error && (
          <ErrorState description={error} onRetry={() => onRefresh(chart.datasetId)} className="border-none py-6" />
        )}
        {!error && !rows && (
          <div className="flex h-70 items-center justify-center">
            <Spinner />
          </div>
        )}
        {!error && rows && (
          <>
            <ChartRenderer chart={chart} data={data} height={isFullscreen ? 480 : 280} />
            <AnnotationLayer
              annotations={annotations || []}
              isAddMode={isAnnotating}
              canEdit={canAnnotate}
              onAdd={(payload) => {
                onAddAnnotation(chart.id, payload);
                setIsAnnotating(false);
              }}
              onDelete={onDeleteAnnotation}
            />
          </>
        )}
      </div>
    </>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4">
        <Card className="w-full max-w-4xl p-5">{body}</Card>
      </div>
    );
  }

  return <Card className="p-5">{body}</Card>;
}

function MenuItem({ icon: Icon, label, onClick, danger, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm disabled:cursor-not-allowed disabled:opacity-40",
        danger ? "text-danger hover:bg-danger-wash" : "text-foreground hover:bg-muted"
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </button>
  );
}
