import axios from "axios";
import i18n from "@/i18n";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function formatDetail(detail: unknown): string | null {
  if (typeof detail === "string" && detail.trim().length > 0) {
    return detail;
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (isRecord(item) && typeof item.msg === "string") {
          return item.msg;
        }
        return null;
      })
      .filter((item): item is string => item !== null);

    if (messages.length > 0) {
      return messages.join(". ");
    }
  }

  return null;
}

export function isAuthFailure(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }
  const status = error.response?.status;
  return status === 401 || status === 403;
}

export function isApiUnreachable(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  if (!error.response) {
    return true;
  }

  return error.response.status >= 500;
}

export function getApiErrorMessage(error: unknown, fallback?: string): string {
  const generic = fallback ?? i18n.t("errors.generic");

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 401) {
      return i18n.t("errors.sessionExpired");
    }

    if (status === 403) {
      return i18n.t("errors.forbidden");
    }

    if (status === 409) {
      return i18n.t("errors.conflict");
    }

    const data = error.response?.data;
    const detail = isRecord(data) ? formatDetail(data.detail) : null;
    if (detail) {
      return detail;
    }

    if (error.message === "Network Error") {
      return i18n.t("errors.network");
    }

    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return generic;
}
