import { getRefreshToken, getAccessToken, setTokens, clearTokens } from "@/auth/authStorage";

const API_BASE = "/api/v1";

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!res.ok) {
    clearTokens();
    return null;
  }

  const data = await res.json();
  setTokens(data.access_token, refreshToken);
  return data.access_token;
}

function getHeaders(h?: RequestInit["headers"]): Record<string, string> {
  if (!h) return {};
  if (h instanceof Headers) return Object.fromEntries(h.entries());
  if (Symbol.iterator in h) {
    return Object.fromEntries(
      Array.from(h as Iterable<Iterable<string>>, (entry) => Array.from(entry) as [string, string]),
    );
  }
  const headers: Record<string, string> = {};
  for (const [name, value] of Object.entries(h as Record<string, string | undefined>)) {
    if (value !== undefined) headers[name] = value;
  }
  return headers;
}

function isAuthEndpoint(url: string): boolean {
  return url.includes("/auth/login") || url.includes("/auth/refresh");
}

export async function customFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const fullUrl = url.startsWith("/api/v1") ? url : `${API_BASE}${url}`;
  const headers = getHeaders(options.headers);

  const accessToken = getAccessToken();
  if (accessToken && !isAuthEndpoint(fullUrl)) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const doFetch = () =>
    fetch(fullUrl, {
      ...options,
      headers,
    });

  let res = await doFetch();

  if (res.status === 401 && !isAuthEndpoint(fullUrl)) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    const newToken = await refreshPromise;
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      res = await doFetch();
    } else {
      window.location.href = "/login";
    }
  }

  const body = [204, 205, 304].includes(res.status) ? null : await res.text();
  const data = body ? JSON.parse(body) : {};
  return { data, status: res.status, headers: res.headers } as T;
}

export default customFetch;
