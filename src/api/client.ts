import { ApiError, type ApiErrorCode } from '@/types/api';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '@/utils/constants';

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  timeoutMs?: number;
  /**
   * When true, a 401 response will attempt guest-session restoration once
   * and retry the request automatically. MUST stay false for non-idempotent
   * mutations like POST /verifications.
   */
  retryOnUnauthorized?: boolean;
  /** Internal flag to avoid infinite session-restore loops. */
  skipSessionRecovery?: boolean;
};

let restoreSessionPromise: Promise<boolean> | null = null;

async function restoreGuestSessionOnce(): Promise<boolean> {
  if (!restoreSessionPromise) {
    restoreSessionPromise = (async () => {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 15_000);
        try {
          const response = await fetch(`${API_BASE_URL}/guest-sessions`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              Accept: 'application/json',
            },
            signal: controller.signal,
          });
          return response.ok;
        } finally {
          window.clearTimeout(timer);
        }
      } catch {
        return false;
      } finally {
        restoreSessionPromise = null;
      }
    })();
  }
  return restoreSessionPromise;
}

function mapStatusToCode(status: number): ApiErrorCode {
  switch (status) {
    case 401:
      return 'UNAUTHORIZED';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 413:
      return 'PAYLOAD_TOO_LARGE';
    case 415:
      return 'UNSUPPORTED_MEDIA';
    case 422:
      return 'VALIDATION_ERROR';
    case 429:
      return 'RATE_LIMITED';
    default:
      if (status >= 500) return 'SERVER_ERROR';
      return 'UNKNOWN';
  }
}

function extractErrorMessage(
  status: number,
  detail: unknown,
  fallback: string,
): string {
  if (typeof detail === 'object' && detail !== null) {
    const obj = detail as Record<string, unknown>;
    if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
    if (Array.isArray(obj.detail) && obj.detail.length > 0) {
      const first = obj.detail[0] as Record<string, unknown> | undefined;
      if (first && typeof first.msg === 'string') return first.msg;
    }
  }
  if (typeof detail === 'string' && detail.trim()) return detail;

  switch (status) {
    case 401:
      return 'Your guest session expired. Please retry to continue.';
    case 404:
      return 'The requested resource or endpoint was not found.';
    case 409:
      return 'The selected document is not indexed yet or conflicts with an existing resource.';
    case 413:
      return 'The selected document exceeds the 10 MB upload limit.';
    case 415:
      return 'Only PDF and UTF-8 TXT documents are supported.';
    case 422:
      return 'The submitted input is invalid or exceeds the allowed length.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
    case 502:
    case 503:
      return 'The verification backend or AI provider is temporarily unavailable.';
    default:
      return fallback;
  }
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') || '';
  if (response.status === 204) return undefined;
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }
  try {
    const text = await response.text();
    return text || undefined;
  } catch {
    return undefined;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    body,
    headers,
    timeoutMs = REQUEST_TIMEOUT_MS,
    retryOnUnauthorized = false,
    skipSessionRecovery = false,
    method = 'GET',
    ...rest
  } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }
  if (body !== undefined && !isFormData && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      method,
      credentials: 'include',
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError({
        message: 'The request timed out. Please check the backend connection and try again.',
        status: null,
        code: 'TIMEOUT',
      });
    }
    throw new ApiError({
      message:
        'Unable to reach the GroundCheck AI backend. Verify that FastAPI is running and CORS allows credentials.',
      status: null,
      code: 'NETWORK_ERROR',
      detail: err,
    });
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (response.status === 401 && !skipSessionRecovery) {
    const restored = await restoreGuestSessionOnce();
    if (restored && retryOnUnauthorized) {
      return apiRequest<T>(path, {
        ...options,
        skipSessionRecovery: true,
        retryOnUnauthorized: false,
      });
    }

    const detail = await parseResponseBody(response);
    throw new ApiError({
      message: restored
        ? 'Your guest session was refreshed. Please click retry to run this request again.'
        : 'Your guest session expired and could not be restored automatically.',
      status: 401,
      code: 'UNAUTHORIZED',
      detail,
      sessionRestored: restored,
    });
  }

  const parsed = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiError({
      message: extractErrorMessage(
        response.status,
        parsed,
        `Request failed with status ${response.status}.`,
      ),
      status: response.status,
      code: mapStatusToCode(response.status),
      detail: parsed,
    });
  }

  return parsed as T;
}
