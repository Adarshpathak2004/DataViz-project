import { apiClient } from "./apiClient";
import { DATASET } from "@/constants/endpoints";
import { normalizeDataset } from "@/utils/normalize";

export async function uploadDataset(workspaceId, file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post(DATASET.upload(workspaceId), formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    },
  });
  return normalizeDataset(data.dataset);
}

export async function listDatasets(workspaceId) {
  const { data } = await apiClient.get(DATASET.listByWorkspace(workspaceId));
  return data.datasets.map(normalizeDataset);
}

export async function getDataset(datasetId) {
  const { data } = await apiClient.get(DATASET.getById(datasetId));
  return normalizeDataset(data.dataset);
}

export async function deleteDataset(datasetId) {
  const { data } = await apiClient.delete(DATASET.delete(datasetId));
  return data;
}

export async function renameDataset(datasetId, name) {
  const { data } = await apiClient.put(DATASET.rename(datasetId), { name });
  return normalizeDataset(data.dataset);
}
