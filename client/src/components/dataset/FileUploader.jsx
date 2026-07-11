import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { UploadCloud } from "lucide-react";
import * as datasetService from "@/services/datasetService";
import { cn } from "@/utils/cn";

const ALLOWED_EXTENSIONS = [".csv", ".json", ".xlsx", ".xls"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function validateFile(file) {
  const ext = "." + file.name.split(".").pop().toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `Unsupported file type. Use ${ALLOWED_EXTENSIONS.join(", ")}.`;
  }
  if (file.size > MAX_SIZE_BYTES) {
    return "File too large. Maximum size is 5MB.";
  }
  return null;
}

export function FileUploader({ workspaceId, onUploaded }) {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(null);
  const [fileName, setFileName] = useState(null);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setFileName(file.name);
    setProgress(0);
    try {
      const dataset = await datasetService.uploadDataset(workspaceId, file, setProgress);
      toast.success(`"${dataset.originalFileName}" uploaded`);
      onUploaded(dataset);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setProgress(null);
      setFileName(null);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
      }}
      onClick={() => progress === null && inputRef.current?.click()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
        isDragging ? "border-primary bg-primary-wash" : "border-border hover:border-border-strong"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_EXTENSIONS.join(",")}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      {progress === null ? (
        <>
          <span className="flex size-11 items-center justify-center rounded-full bg-primary-wash">
            <UploadCloud className="size-5 text-primary" aria-hidden="true" />
          </span>
          <p className="text-sm font-medium text-foreground">
            Drag a file here, or click to browse
          </p>
          <p className="text-xs text-muted-foreground">CSV, XLSX, XLS, or JSON — up to 5MB</p>
        </>
      ) : (
        <div className="w-full max-w-xs">
          <p className="truncate text-sm font-medium text-foreground">{fileName}</p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{progress}%</p>
        </div>
      )}
    </div>
  );
}
