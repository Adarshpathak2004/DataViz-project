import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Download, Expand, Minimize2, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PageSpinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { ChartRenderer } from "@/components/charts/ChartRenderer";
import * as dashboardService from "@/services/dashboardService";
import { buildChartData } from "@/utils/chartData";
import { downloadChartAsPng } from "@/utils/exportChart";
import { APP_ROUTES } from "@/constants/appRoutes";

function ReadOnlyChartCard({ chart, datasetName, rows }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const chartAreaRef = useRef(null);
  const data = rows ? buildChartData(chart, rows) : [];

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
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Expand className="size-4" />}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Download as PNG"
            title="Download chart as PNG"
          >
            <Download className="size-4" />
          </button>
        </div>
      </div>
      <div ref={chartAreaRef} className="mt-3">
        <ChartRenderer chart={chart} data={data} height={isFullscreen ? 480 : 280} />
      </div>
    </>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setIsFullscreen(false)}>
        <Card className="w-full max-w-4xl p-5" onClick={(e) => e.stopPropagation()}>
          {body}
        </Card>
      </div>
    );
  }

  return <Card className="p-5">{body}</Card>;
}

export default function SharedDashboardPage() {
  const { token } = useParams();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    dashboardService
      .getSharedDashboard(token)
      .then(setPayload)
      .catch((err) => setError(err.message));
  }, [token]);

  const datasetById = useMemo(() => {
    const map = new Map();
    (payload?.datasets || []).forEach((d) => map.set(d.id, d));
    return map;
  }, [payload]);

  if (error) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center justify-center px-6">
        <ErrorState title="This link doesn't work" description={error} />
      </div>
    );
  }

  if (!payload) return <PageSpinner />;

  const { dashboard } = payload;
  const charts = dashboard.charts || [];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to={APP_ROUTES.home} className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
            </span>
            DataViz
          </Link>
          <Link to={APP_ROUTES.register} className={buttonVariants({ size: "sm" })}>
            Create your own workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          Public read-only view
        </span>
        <h1 className="mt-3 text-2xl font-semibold text-foreground">{dashboard.name}</h1>
        {dashboard.description && (
          <p className="mt-1 text-sm text-muted-foreground">{dashboard.description}</p>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {charts.map((chart) => {
            const dataset = datasetById.get(chart.datasetId);
            return (
              <ReadOnlyChartCard
                key={chart.id}
                chart={chart}
                datasetName={dataset?.name || "Unknown dataset"}
                rows={dataset?.parsedData || []}
              />
            );
          })}
        </div>
      </main>
    </div>
  );
}
