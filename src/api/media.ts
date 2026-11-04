import type { AxiosRequestConfig } from "axios";
import { apiClient } from "@/api/client";

export async function fetchMediaContentBlob(
  mediaId: string,
  options?: AxiosRequestConfig,
): Promise<Blob> {
  const response = await apiClient.get<Blob>(`/media/${mediaId}/content`, {
    ...options,
    responseType: "blob",
  });
  return response.data;
}
