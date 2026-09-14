export function unwrapData<T>(response: unknown, okStatus = 200): T | undefined {
  const r = response as { data: unknown; status: number } | undefined;
  if (!r || r.status !== okStatus) return undefined;
  return r.data as T;
}

export interface ByteUnitLabels {
  bytes: string;
  kilobytes: string;
  megabytes: string;
}

const defaultByteUnits: ByteUnitLabels = {
  bytes: "B",
  kilobytes: "KB",
  megabytes: "MB",
};

export function formatBytes(bytes: number, units: ByteUnitLabels = defaultByteUnits): string {
  if (bytes < 1024) return `${bytes} ${units.bytes}`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ${units.kilobytes}`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} ${units.megabytes}`;
}

export function formatDateTime(
  iso: string | null | undefined,
  locale = "pl-PL",
): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(locale);
}
