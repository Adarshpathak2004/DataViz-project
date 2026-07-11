// The Dataset model on the backend uses inconsistent casing
// (OriginalfileName, filetype, ParsedData) while every other model is
// camelCase. Normalizing once here means nothing downstream — components,
// hooks, other services — ever needs to know that quirk exists.
export function normalizeDataset(raw) {
  if (!raw) return raw;
  return {
    id: raw._id,
    name: raw.name,
    workspaceId: raw.workspaceId,
    originalFileName: raw.OriginalfileName,
    fileType: raw.filetype,
    filePath: raw.filePath,
    columns: raw.columns || [],
    parsedData: raw.ParsedData || [],
    rowCount: raw.rowCount ?? 0,
    uploadedAt: raw.uploadedAt,
  };
}
