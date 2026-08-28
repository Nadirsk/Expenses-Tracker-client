/**
 * The single HTTP boundary between the SPA and the Laravel API.
 *
 * Responsibilities kept here so no component ever deals with them:
 *   - the shared response envelope is unwrapped into plain data
 *   - failures become a typed `ApiError` carrying field-level messages
 *   - Sanctum's CSRF cookie is fetched before the first mutating request
 *   - credentials are always included so the httpOnly session cookie travels
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8010";

export type ValidationErrors = Record<string, string[]>;

export interface ApiEnvelope<T> {
  success: boolean;
  message: string | null;
  data: T;
  meta?: Record<string, unknown>;
  errors?: ValidationErrors;
}

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
  [key: string]: unknown;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Every non-2xx response becomes one of these. */
export class ApiError extends Error {
  readonly status: number;
  readonly errors: ValidationErrors;

  constructor(message: string, status: number, errors: ValidationErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  get isValidation(): boolean {
    return this.status === 422;
  }

  get isUnauthenticated(): boolean {
    return this.status === 401;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  /** 409 — e.g. deleting a category that expenses still reference. */
  get isConflict(): boolean {
    return this.status === 409;
  }

  get isNetwork(): boolean {
    return this.status === 0;
  }

  /** The first message for a field, for inline form errors. */
  fieldError(field: string): string | undefined {
    return this.errors[field]?.[0];
  }
}

type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let csrfReady: Promise<void> | null = null;

/**
 * Sanctum hands out an XSRF-TOKEN cookie that must be echoed back in the
 * X-XSRF-TOKEN header. The fetch is memoised so a burst of mutations does not
 * trigger a burst of cookie requests, and it is reset on failure so a dropped
 * connection does not permanently poison the client.
 */
async function ensureCsrfCookie(): Promise<void> {
  if (readCookie("XSRF-TOKEN")) return;

  if (!csrfReady) {
    csrfReady = fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then(() => undefined)
      .catch((error) => {
        csrfReady = null;
        throw error;
      });
  }

  await csrfReady;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[2]) : null;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  // API_BASE_URL is "" in production so requests stay same-origin (proxied by
  // next.config.ts rewrites) and cookies remain first-party.
  const base = typeof window !== "undefined" ? window.location.origin : undefined;
  const url = new URL(`${API_BASE_URL}/api${path.startsWith("/") ? path : `/${path}`}`, base);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      // Undefined/null/"" mean "filter not applied" and must not reach the API
      // as empty strings, which would fail enum validation.
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

/**
 * Perform a request and return the unwrapped `data`.
 * Throws `ApiError` on any failure, including network errors (status 0).
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, signal } = options;

  if (MUTATING_METHODS.has(method)) {
    await ensureCsrfCookie();
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const xsrf = readCookie("XSRF-TOKEN");
  if (xsrf) {
    headers["X-XSRF-TOKEN"] = xsrf;
  }

  let response: Response;

  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      credentials: "include",
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "Could not reach the server. Check that the API is running and try again.",
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: ApiEnvelope<T> | null = null;
  const text = await response.text();

  if (text) {
    try {
      payload = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}.`,
      response.status,
      payload?.errors ?? {},
    );
  }

  if (!payload) {
    throw new ApiError("The server returned an unreadable response.", response.status);
  }

  return payload.data;
}

/** Like `apiRequest`, but keeps the `meta` block (pagination, filtered totals). */
export async function apiRequestWithMeta<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T; meta: Record<string, unknown> }> {
  const { method = "GET", query, signal, body } = options;

  if (MUTATING_METHODS.has(method)) {
    await ensureCsrfCookie();
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const xsrf = readCookie("XSRF-TOKEN");
  if (xsrf) headers["X-XSRF-TOKEN"] = xsrf;

  let response: Response;

  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      credentials: "include",
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "Could not reach the server. Check that the API is running and try again.",
      0,
    );
  }

  const text = await response.text();
  let payload: ApiEnvelope<T> | null = null;

  if (text) {
    try {
      payload = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}.`,
      response.status,
      payload?.errors ?? {},
    );
  }

  if (!payload) {
    throw new ApiError("The server returned an unreadable response.", response.status);
  }

  return { data: payload.data, meta: payload.meta ?? {} };
}

export const api = {
  get: <T>(path: string, query?: Record<string, QueryValue>, signal?: AbortSignal) =>
    apiRequest<T>(path, { method: "GET", query, signal }),

  post: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "POST", body }),

  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "PUT", body }),

  patch: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: "PATCH", body }),

  delete: <T = void>(path: string) => apiRequest<T>(path, { method: "DELETE" }),

  paginated: async <T>(
    path: string,
    query?: Record<string, QueryValue>,
    signal?: AbortSignal,
  ): Promise<Paginated<T>> => {
    const { data, meta } = await apiRequestWithMeta<T[]>(path, { method: "GET", query, signal });
    return { items: data, meta: meta as unknown as PaginationMeta };
  },
};
