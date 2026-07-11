import { useState } from "react";
import { MessageCircle, Trash2, X } from "lucide-react";
import { cn } from "@/utils/cn";

// Absolutely-positioned overlay sitting on top of a ChartRenderer. Pins are
// stored as plain xPct/yPct (0-100, relative to this layer's own box) rather
// than mapped back to chart data coordinates — Recharts doesn't expose a
// stable, chart-type-agnostic way to invert pixel->data space, and a visual
// pin at "where you clicked" is what "highlight a point" actually needs.
export function AnnotationLayer({ annotations, isAddMode, canEdit, onAdd, onDelete }) {
  const [draft, setDraft] = useState(null); // { xPct, yPct, text }
  const [openPinId, setOpenPinId] = useState(null);

  const handleClick = (e) => {
    if (!isAddMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setDraft({ xPct, yPct, text: "" });
  };

  const submitDraft = () => {
    if (!draft?.text.trim()) {
      setDraft(null);
      return;
    }
    onAdd({ xPct: draft.xPct, yPct: draft.yPct, text: draft.text.trim() });
    setDraft(null);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "absolute inset-0",
        // Only capture pointer events while actively pinning a note --
        // otherwise this full-size layer sits over the chart and eats the
        // hover events Recharts needs to trigger its own tooltip.
        isAddMode ? "cursor-crosshair pointer-events-auto" : "pointer-events-none"
      )}
    >
      {annotations.map((a) => (
        <div
          key={a._id}
          style={{ left: `${a.xPct}%`, top: `${a.yPct}%` }}
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpenPinId(openPinId === a._id ? null : a._id);
            }}
            className="flex size-5 items-center justify-center rounded-full border-2 border-card bg-warning text-white shadow-md"
            aria-label={`Annotation: ${a.text}`}
          >
            <MessageCircle className="size-3" aria-hidden="true" />
          </button>

          {openPinId === a._id && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-1/2 top-full z-20 mt-1.5 w-48 -translate-x-1/2 rounded-lg border border-border bg-card p-2.5 text-left shadow-popover"
            >
              <p className="text-xs text-foreground">{a.text}</p>
              <div className="mt-1.5 flex items-center justify-between">
                <p className="text-[11px] text-faint-foreground">{a.createdByName}</p>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(a._id);
                      setOpenPinId(null);
                    }}
                    className="flex size-5 items-center justify-center rounded text-danger hover:bg-danger-wash"
                    aria-label="Delete annotation"
                  >
                    <Trash2 className="size-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ))}

      {draft && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ left: `${draft.xPct}%`, top: `${draft.yPct}%` }}
          className="absolute z-20 w-52 -translate-x-1/2 rounded-lg border border-primary bg-card p-2 shadow-popover"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-foreground">New note</p>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted"
              aria-label="Cancel"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </div>
          <textarea
            autoFocus
            rows={2}
            value={draft.text}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitDraft();
              }
            }}
            placeholder="Pin a note here…"
            className="mt-1 w-full resize-none rounded-md border border-border bg-background-subtle p-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={submitDraft}
            className="mt-1.5 w-full rounded-md bg-primary py-1 text-xs font-medium text-primary-foreground"
          >
            Pin note
          </button>
        </div>
      )}
    </div>
  );
}
