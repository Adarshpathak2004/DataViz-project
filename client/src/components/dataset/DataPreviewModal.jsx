import { useMemo, useState } from "react";
import { BarChart2, Table2, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { computeDatasetStats } from "@/utils/datasetStats";
import { cn } from "@/utils/cn";

const PREVIEW_ROWS = 10;

export function DataPreviewModal({ dataset, onClose }) {
  const [tab, setTab] = useState("preview");
  const stats = useMemo(
    () => computeDatasetStats(dataset.columns, dataset.parsedData),
    [dataset]
  );

  return (
    <Modal onClose={onClose}>
      <Card className="flex max-h-[85vh] w-full max-w-4xl flex-col p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{dataset.name}</h2>
            <p className="text-sm text-muted-foreground">
              {dataset.rowCount.toLocaleString()} rows · {dataset.columns.length} columns
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 flex gap-1 border-b border-border">
          {[
            { id: "preview", label: "Preview", icon: Table2 },
            { id: "stats", label: "Statistics", icon: BarChart2 },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                tab === t.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <t.icon className="size-4" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex-1 overflow-auto scrollbar-thin">
          {tab === "preview" && (
            <table className="w-full min-w-max text-left text-sm">
              <thead className="sticky top-0 bg-card">
                <tr>
                  {dataset.columns.map((col) => (
                    <th
                      key={col}
                      className="whitespace-nowrap border-b border-border px-3 py-2 font-semibold text-foreground"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataset.parsedData.slice(0, PREVIEW_ROWS).map((row, i) => (
                  <tr key={i} className="border-b border-border">
                    {dataset.columns.map((col) => (
                      <td key={col} className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                        {String(row[col] ?? "—")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "stats" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {stats.map((stat) => (
                <div key={stat.column} className="rounded-lg border border-border p-3">
                  <p className="truncate text-sm font-semibold text-foreground">{stat.column}</p>
                  <p className="text-xs uppercase tracking-wide text-faint-foreground">
                    {stat.type}
                  </p>
                  {stat.type === "number" && (
                    <dl className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                      <Stat label="Min" value={stat.min.toLocaleString()} />
                      <Stat label="Max" value={stat.max.toLocaleString()} />
                      <Stat label="Avg" value={stat.avg.toFixed(2)} />
                      <Stat label="Sum" value={stat.sum.toLocaleString()} />
                    </dl>
                  )}
                  {stat.type === "string" && (
                    <div className="mt-2 space-y-1 text-xs">
                      <Stat label="Unique values" value={stat.uniqueCount} />
                      <p className="text-muted-foreground">
                        Top:{" "}
                        {stat.topValues.map((tv) => `${tv.value} (${tv.count})`).join(", ")}
                      </p>
                    </div>
                  )}
                  {stat.type === "empty" && (
                    <p className="mt-2 text-xs text-muted-foreground">No values</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </Modal>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
