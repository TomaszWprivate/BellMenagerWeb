import type { AxiosRequestConfig, AxiosResponse } from "axios";
import { apiClient } from "@/api/client";

export const customInstance = <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const merged: AxiosRequestConfig = { ...config, ...options };

  if (typeof FormData !== "undefined" && merged.data instanceof FormData) {
    const headers = merged.headers;
    if (headers && typeof headers === "object") {
      delete (headers as Record<string, unknown>)["Content-Type"];
      delete (headers as Record<string, unknown>)["content-type"];
    }
  }

  return apiClient(merged).then(({ data }: AxiosResponse<T>) => data);
};

export default customInstance;
