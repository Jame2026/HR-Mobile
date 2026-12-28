import { API_BASE_URL, assertValidApiBaseUrl } from '../config/api';

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'unauthorized'
  | 'forbidden'
  | 'rate_limited'
  | 'http'
  | 'invalid_response';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly requestId?: string;
  readonly retryAfterSeconds?: number;

  constructor(
    kind: ApiErrorKind,
    message: string,
    options?: {
      status?: number;
      requestId?: string;
      retryAfterSeconds?: number;
    },
  ) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options?.status;
    this.requestId = options?.requestId;
    this.retryAfterSeconds = options?.retryAfterSeconds;
  }
}

export interface ApiEnvelope<T> {
  success: true;
  message: string;
  data: T;
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
  auth?: boolean;
}

const DEFAULT_TIMEOUT_MS = 15_000;

let inMemorySession: SessionTokens | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setSessionTokens(tokens: SessionTokens | null): void {
  inMemorySession = tokens
    ? {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      }
    : null;
}

export function getRefreshToken(): string | null {
  return inMemorySession?.refreshToken ?? null;
}

export function clearSessionTokens(): void {
  inMemorySession = null;
}

export function setOnUnauthorized(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

function buildUrl(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) {
    throw new ApiError(
      'invalid_response',
      'API requests must use a service-relative path.',
    );
  }
  const base = assertValidApiBaseUrl(API_BASE_URL, __DEV__);
  return `${base}${path}`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseErrorBody(payload: unknown): {
  message?: string;
  requestId?: string;
  retryAfterSeconds?: number;
} {
  if (!isObject(payload)) {
    return {};
  }
  const message =
    typeof payload.message === 'string' && payload.message.trim()
      ? payload.message.trim()
      : undefined;
  const requestId =
    typeof payload.requestId === 'string' ? payload.requestId : undefined;
  const details = isObject(payload.details) ? payload.details : undefined;
  const retryAfterSeconds =
    details && typeof details.retryAfterSeconds === 'number'
      ? details.retryAfterSeconds
      : undefined;
  return { message, requestId, retryAfterSeconds };
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T | undefined> {
  const {
    method = 'GET',
    body,
    headers: extraHeaders,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    auth = true,
  } = options;

  const url = buildUrl(path);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...extraHeaders,
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth && inMemorySession?.accessToken) {
    headers.Authorization = `Bearer ${inMemorySession.accessToken}`;
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      throw new ApiError('aborted', 'Request cancelled.');
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new ApiError('timeout', 'The request timed out. Please try again.');
    }
    if (signal?.aborted || (err as { name?: string })?.name === 'AbortError') {
      throw new ApiError('aborted', 'Request cancelled.');
    }
    throw new ApiError(
      'network',
      'Unable to reach the server. Check your connection and try again.',
    );
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }

  if (response.status === 204) {
    return undefined;
  }

  let parsed: unknown;
  try {
    parsed = await response.json();
  } catch {
    if (!response.ok) {
      throw new ApiError('http', 'The server returned an unexpected error.', {
        status: response.status,
      });
    }
    throw new ApiError(
      'invalid_response',
      'The server returned an unreadable response.',
      { status: response.status },
    );
  }

  if (!response.ok) {
    const info = parseErrorBody(parsed);
    if (response.status === 401) {
      if (auth) {
        clearSessionTokens();
        onUnauthorizedHandler?.();
      }
      throw new ApiError(
        'unauthorized',
        info.message ?? 'Your session has expired. Please sign in again.',
        { status: 401, requestId: info.requestId },
      );
    }
    if (response.status === 403) {
      throw new ApiError(
        'forbidden',
        info.message ?? 'You do not have permission to view this resource.',
        { status: 403, requestId: info.requestId },
      );
    }
    if (response.status === 429) {
      throw new ApiError(
        'rate_limited',
        info.message ?? 'Too many attempts. Please wait and try again.',
        {
          status: 429,
          requestId: info.requestId,
          retryAfterSeconds: info.retryAfterSeconds,
        },
      );
    }
    throw new ApiError(
      'http',
      info.message ?? 'The request could not be completed.',
      { status: response.status, requestId: info.requestId },
    );
  }

  if (!isObject(parsed) || parsed.success !== true || !('data' in parsed)) {
    throw new ApiError(
      'invalid_response',
      'The server returned an unexpected response format.',
      { status: response.status },
    );
  }

  return parsed.data as T;
}
