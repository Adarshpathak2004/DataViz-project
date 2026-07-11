import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { CHART_TYPES, AGGREGATIONS, CHART_COLORS } from "@/constants/chartTypes";
import { cn } from "@/utils/cn";

const FIELD_LABEL = "mb-1.5 block text-sm font-medium text-foreground";
const SELECT_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

export function ChartEditorModal({ datasets, initialChart, onClose, onSave }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      datasetId: datasets[0]?.id || "",
      chartType: "bar",
      xKey: "",
      yKey: "",
      aggregation: "sum",
      sortDirection: "none",
      color: CHART_COLORS[0],
      showLegend: true,
      showTooltip: true,
      ...initialChart,
    },
  });

  const datasetId = watch("datasetId");
  const chartType = watch("chartType");
  const color = watch("color");
  const columns = useMemo(
    () => datasets.find((d) => d.id === datasetId)?.columns || [],
    [datasets, datasetId]
  );
  const isScatter = chartType === "scatter";

  const onSubmit = (values) => {
    onSave({
      id: initialChart?.id || crypto.randomUUID(),
      createdAt: initialChart?.createdAt || new Date().toISOString(),
      ...values,
    });
  };

  return (
    <Modal onClose={onClose}>
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto scrollbar-thin p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {initialChart ? "Edit chart" : "New chart"}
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

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <Input
            label="Title"
            placeholder="Revenue by month"
            error={errors.title?.message}
            {...register("title", { required: "Give the chart a title" })}
          />

          <div>
            <label className={FIELD_LABEL}>Dataset</label>
            <select className={SELECT_CLASS} {...register("datasetId", { required: true })}>
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={FIELD_LABEL}>Chart type</label>
            <div className="grid grid-cols-5 gap-2">
              {CHART_TYPES.map((type) => (
                <label
                  key={type.value}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 text-xs",
                    chartType === type.value
                      ? "border-primary bg-primary-wash text-primary"
                      : "border-border text-muted-foreground hover:bg-muted"
                  )}
                >
                  <input type="radio" value={type.value} className="hidden" {...register("chartType")} />
                  <type.icon className="size-4" aria-hidden="true" />
                  {type.label}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={FIELD_LABEL}>{isScatter ? "X value" : "X-axis (category)"}</label>
              <select className={SELECT_CLASS} {...register("xKey", { required: true })}>
                <option value="">Select column</option>
                {columns.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={FIELD_LABEL}>{isScatter ? "Y value" : "Y-axis (value)"}</label>
              <select className={SELECT_CLASS} {...register("yKey", { required: true })}>
                <option value="">Select column</option>
                {columns.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!isScatter && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={FIELD_LABEL}>Aggregation</label>
                <select className={SELECT_CLASS} {...register("aggregation")}>
                  {AGGREGATIONS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={FIELD_LABEL}>Sort</label>
                <select className={SELECT_CLASS} {...register("sortDirection")}>
                  <option value="none">Unsorted</option>
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label className={FIELD_LABEL}>Color</label>
            <div className="flex gap-2">
              {CHART_COLORS.map((swatch) => (
                <label
                  key={swatch}
                  className={cn(
                    "flex size-8 cursor-pointer items-center justify-center rounded-full border-2",
                    color === swatch ? "border-foreground" : "border-transparent"
                  )}
                >
                  <input type="radio" value={swatch} className="hidden" {...register("color")} />
                  <span className="size-6 rounded-full" style={{ background: swatch }} aria-hidden="true" />
                  <span className="sr-only">{swatch}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-5">
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                className="size-4 rounded border-border-strong text-primary focus:ring-primary/30"
                {...register("showLegend")}
              />
              Show legend
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                className="size-4 rounded border-border-strong text-primary focus:ring-primary/30"
                {...register("showTooltip")}
              />
              Show tooltip on hover
            </label>
          </div>

          <Button type="submit" className="w-full" isLoading={isSubmitting} disabled={columns.length === 0}>
            {initialChart ? "Save changes" : "Add chart"}
          </Button>
          {columns.length === 0 && (
            <p className="text-center text-xs text-danger">
              This dataset has no columns available — pick another dataset.
            </p>
          )}
        </form>
      </Card>
    </Modal>
  );
}
