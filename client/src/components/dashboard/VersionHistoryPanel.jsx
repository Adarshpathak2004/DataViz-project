import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { History, RotateCcw, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import * as dashboardService from "@/services/dashboardService";

function formatTimestamp(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function VersionHistoryPanel({ dashboardId, canRestore, onClose, onRestored }) {
  const [versions, setVersions] = useState(null);
  const [error, setError] = useState(null);
  const [restoringId, setRestoringId] = useState(null);

  const load = () => {
    setError(null);
    dashboardService
      .getDashboardVersions(dashboardId)
      .then((data) => setVersions([...data].reverse())) // newest first
      .catch((err) => setError(err.message));
  };

  useEffect(load, [dashboardId]);

  const handleRestore = async (version) => {
    if (
      !window.confirm(
        `Restore the version from ${formatTimestamp(version.savedAt)}? This replaces the dashboard's current charts — the current state is saved as a new version first, so nothing is lost.`
      )
    )
      return;

    setRestoringId(version._id);
    try {
      const dashboard = await dashboardService.restoreDashboardVersion(dashboardId, version._id);
      onRestored(dashboard.charts);
      toast.success("Version restored");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <Modal onClose={onClose}>
      <Card className="flex max-h-[80vh] w-full max-w-lg flex-col p-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <History className="size-4" aria-hidden="true" />
            Version history
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto scrollbar-thin">
          {error && <ErrorState description={error} onRetry={load} className="border-none py-6" />}
          {!error && versions === null && (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          )}
          {!error && versions?.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">No saved versions yet.</p>
          )}
          {!error && versions && versions.length > 0 && (
            <ul className="space-y-2">
              {versions.map((version, i) => {
                const isCurrent = i === 0;
                return (
                  <li
                    key={version._id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          {formatTimestamp(version.savedAt)}
                        </p>
                        {isCurrent && <Badge variant="primary">Current</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Saved by {version.savedByName || "Someone"} · {version.charts?.length || 0} chart
                        {version.charts?.length === 1 ? "" : "s"}
                      </p>
                      {version.note && (
                        <p className="mt-1 text-xs italic text-faint-foreground">{version.note}</p>
                      )}
                    </div>
                    {canRestore && !isCurrent && (
                      <Button
                        size="sm"
                        variant="outline"
                        icon={RotateCcw}
                        isLoading={restoringId === version._id}
                        onClick={() => handleRestore(version)}
                      >
                        Restore
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>
    </Modal>
  );
}
