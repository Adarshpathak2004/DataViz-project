import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, Database, Eye, Pencil, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Badge } from "@/components/ui/Badge";
import { FileUploader } from "@/components/dataset/FileUploader";
import { DataPreviewModal } from "@/components/dataset/DataPreviewModal";
import { useSocket } from "@/hooks/useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import * as datasetService from "@/services/datasetService";
import { normalizeDataset } from "@/utils/normalize";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function RenameField({ dataset, onRenamed }) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(dataset.name);
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const trimmed = value.trim();
    if (!trimmed || trimmed === dataset.name) {
      setIsEditing(false);
      setValue(dataset.name);
      return;
    }
    setIsSaving(true);
    try {
      const updated = await datasetService.renameDataset(dataset.id, trimmed);
      onRenamed(updated);
      setIsEditing(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1.5">
        <input
          autoFocus
          value={value}
          disabled={isSaving}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") {
              setIsEditing(false);
              setValue(dataset.name);
            }
          }}
          className="h-8 rounded-lg border border-primary bg-card px-2 text-sm text-foreground focus:outline-none"
        />
        <button
          type="button"
          onClick={save}
          disabled={isSaving}
          className="flex size-7 items-center justify-center rounded-lg text-success hover:bg-success-wash"
          aria-label="Save name"
        >
          <Check className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            setIsEditing(false);
            setValue(dataset.name);
          }}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
          aria-label="Cancel"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsEditing(true)}
      className="group flex items-center gap-1.5 text-left"
    >
      <span className="truncate font-medium text-foreground">{dataset.name}</span>
      <Pencil className="size-3 shrink-0 text-faint-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
    </button>
  );
}

export default function DatasetsPage() {
  const { workspaceId } = useParams();
  const { socket } = useSocket();
  const [datasets, setDatasets] = useState(null);
  const [error, setError] = useState(null);
  const [previewDataset, setPreviewDataset] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const loadingFullDataset = useRef(false);

  const load = useCallback(() => {
    setError(null);
    datasetService
      .listDatasets(workspaceId)
      .then(setDatasets)
      .catch((err) => setError(err.message));
  }, [workspaceId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;

    const handleUploaded = ({ dataset }) => {
      const normalized = normalizeDataset(dataset);
      setDatasets((prev) => (prev ? [normalized, ...prev.filter((d) => d.id !== normalized.id)] : prev));
    };
    const handleDeleted = ({ datasetId }) => {
      setDatasets((prev) => (prev || []).filter((d) => d.id !== datasetId));
    };
    const handleRenamed = ({ datasetId, name }) => {
      setDatasets((prev) => (prev || []).map((d) => (d.id === datasetId ? { ...d, name } : d)));
    };

    socket.on(SOCKET_EVENTS.DATASET_UPLOADED, handleUploaded);
    socket.on(SOCKET_EVENTS.DATASET_DELETED, handleDeleted);
    socket.on(SOCKET_EVENTS.DATASET_RENAMED, handleRenamed);
    return () => {
      socket.off(SOCKET_EVENTS.DATASET_UPLOADED, handleUploaded);
      socket.off(SOCKET_EVENTS.DATASET_DELETED, handleDeleted);
      socket.off(SOCKET_EVENTS.DATASET_RENAMED, handleRenamed);
    };
  }, [socket]);

  const handleDelete = async (dataset) => {
    if (!window.confirm(`Delete "${dataset.name}"? This can't be undone.`)) return;
    setBusyId(dataset.id);
    try {
      await datasetService.deleteDataset(dataset.id);
      setDatasets((prev) => prev.filter((d) => d.id !== dataset.id));
      toast.success("Dataset deleted");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const handlePreview = async (dataset) => {
    if (loadingFullDataset.current) return;
    loadingFullDataset.current = true;
    try {
      const full = await datasetService.getDataset(dataset.id);
      setPreviewDataset(full);
    } catch (error) {
      toast.error(error.message);
    } finally {
      loadingFullDataset.current = false;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-foreground">Datasets</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Upload a CSV, Excel, or JSON file to make it available for charts in this workspace.
      </p>

      <div className="mt-6">
        <FileUploader
          workspaceId={workspaceId}
          onUploaded={(dataset) =>
            // Deduped: the backend's own upload broadcast (io.to includes the
            // sender) can reach this same client's socket before this HTTP
            // response resolves, so both paths must agree on "already have it".
            setDatasets((prev) => [dataset, ...(prev || []).filter((d) => d.id !== dataset.id)])
          }
        />
      </div>

      <div className="mt-8">
        {datasets === null && !error && (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}

        {error && <ErrorState description={error} onRetry={load} />}

        {datasets && datasets.length === 0 && (
          <EmptyState icon={Database} title="No datasets yet" description="Upload a file above to get started." />
        )}

        {datasets && datasets.length > 0 && (
          <Card className="divide-y divide-border">
            {datasets.map((dataset) => (
              <div key={dataset.id} className="flex items-center gap-3 p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-wash">
                  <Database className="size-4 text-primary" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <RenameField
                    dataset={dataset}
                    onRenamed={(updated) =>
                      setDatasets((prev) => prev.map((d) => (d.id === dataset.id ? { ...d, ...updated } : d)))
                    }
                  />
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {dataset.rowCount.toLocaleString()} rows · {formatDate(dataset.uploadedAt)}
                  </p>
                </div>
                <Badge variant="accent">{dataset.fileType}</Badge>
                <button
                  type="button"
                  onClick={() => handlePreview(dataset)}
                  className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label={`Preview ${dataset.name}`}
                  title="Preview"
                >
                  <Eye className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={busyId === dataset.id}
                  onClick={() => handleDelete(dataset)}
                  className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-danger-wash hover:text-danger disabled:opacity-50"
                  aria-label={`Delete ${dataset.name}`}
                  title="Delete"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </Card>
        )}
      </div>

      {previewDataset && (
        <DataPreviewModal dataset={previewDataset} onClose={() => setPreviewDataset(null)} />
      )}
    </div>
  );
}
