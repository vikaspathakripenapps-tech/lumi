/* ==========================================================================
   API CONFIG
   The backend URL used to be hardcoded in 13 separate files — changing the
   ngrok tunnel meant 13 edits. It now lives here (override with
   VITE_API_BASE_URL in .env) and every call goes through `apiFetch`.
   ========================================================================== */

/**
 * Accepts either the bare origin (`https://xxx.ngrok-free.app`) or the full API
 * root (`https://xxx.ngrok-free.app/api/`). Every `apiFetch` path below already
 * starts with `/api`, so a trailing slash or `/api` segment is trimmed off here
 * rather than silently producing `/api/api/...`.
 */
const normaliseBaseUrl = (url: string): string =>
  url.trim().replace(/\/+$/, '').replace(/\/api$/i, '');

export const API_BASE_URL: string = normaliseBaseUrl(
  import.meta.env.VITE_API_BASE_URL || 'https://80af-111-93-46-102.ngrok-free.app',
);

/**
 * Placeholder tokens used to browse the panel without a backend. When one of
 * these is active every page falls back to its local mock data instead of
 * firing requests that are guaranteed to fail.
 */
const DEMO_TOKENS = new Set(['astro-admin-bypass-token', 'astro-admin-demo-token']);

export const isLiveToken = (token: string | null | undefined): token is string =>
  Boolean(token) && !DEMO_TOKENS.has(token as string);

export const authHeaders = (token?: string | null): Record<string, string> => ({
  // ngrok's interstitial page breaks fetch unless this header is present
  'ngrok-skip-browser-warning': 'true',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  token?: string | null;
  /** Plain object — serialised as JSON with the right Content-Type. */
  body?: unknown;
  /** Abort the request after this many ms. Defaults to 20s. */
  timeoutMs?: number;
}

/**
 * Thin `fetch` wrapper: prefixes the base URL, attaches auth headers,
 * serialises JSON bodies, enforces a timeout and turns non-2xx responses into
 * a typed `ApiError` carrying the backend's message.
 */
export const apiFetch = async <T = unknown>(
  path: string,
  { token, body, timeoutMs = 20000, headers, ...init }: ApiFetchOptions = {},
): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  // Chain a caller-supplied signal into ours rather than replacing it, so a
  // request that passes its own AbortController still gets the timeout.
  if (init.signal) {
    if (init.signal.aborted) controller.abort();
    else init.signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        ...authHeaders(token),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        (payload && (payload.detail || payload.message)) ||
        `Request failed with status ${response.status}`;
      throw new ApiError(String(message), response.status);
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Please try again.', 408);
    }
    throw new ApiError('Could not reach the server. Check your connection.', 0);
  } finally {
    clearTimeout(timer);
  }
};

/** Message suitable for a toast, whatever was thrown. */
export const errorMessage = (error: unknown, fallback = 'Something went wrong'): string =>
  error instanceof Error && error.message ? error.message : fallback;
