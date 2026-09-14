import type { SchedulerStatusResponse } from "@/api/generated/schemas";
import i18n from "@/i18n";

const API_BASE = "/api/v1";

export async function publicFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const fullUrl = url.startsWith("/api/v1") ? url : `${API_BASE}${url}`;
  const res = await fetch(fullUrl, options);

  const body = [204, 205, 304].includes(res.status) ? null : await res.text();
  const data = body ? JSON.parse(body) : {};
  return { data, status: res.status, headers: res.headers } as T;
}

export async function fetchSchedulerStatusPublic(): Promise<SchedulerStatusResponse> {
  const res = await publicFetch<{ data: SchedulerStatusResponse; status: number }>(
    "/scheduler/status",
  );
  if (res.status !== 200) {
    throw new Error(i18n.t("errors.schedulerStatus"));
  }
  return res.data;
}
