import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const CHUNK_RELOAD_STORAGE_KEY = 'ngwatano_chunk_reload_at_v1';
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

const CHUNK_ERROR_PATTERNS = [
  'failed to fetch dynamically imported module',
  'importing a module script failed',
  'error loading dynamically imported module',
  'loading chunk',
  'chunkloaderror',
  'unable to preload css',
];

export function isChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  const name =
    typeof err === 'object' && 'name' in err
      ? String((err as { name?: unknown }).name ?? '').toLowerCase()
      : '';
  const message =
    err instanceof Error
      ? err.message.toLowerCase()
      : typeof err === 'string'
      ? err.toLowerCase()
      : typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message ?? '').toLowerCase()
      : '';

  if (name === 'chunkloaderror') return true;
  return CHUNK_ERROR_PATTERNS.some((pattern) => message.includes(pattern));
}

export function isTransientApiError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status =
    'status' in err && typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : undefined;
  const code =
    'code' in err && typeof (err as { code?: unknown }).code === 'string'
      ? (err as { code: string }).code
      : undefined;

  if (code === 'ABORTED') return false;
  if (code === 'NETWORK_ERROR' || code === 'TIMEOUT_ERROR') return true;
  if (status === 0 || status === 408 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  return false;
}

export interface MinimalStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Recovers from stale post-deploy JS chunk hashes with a single guarded reload.
 * Returns true if a reload was initiated, false if throttled by cooldown.
 */
export function attemptSingleChunkReload(
  storage?: MinimalStorage | null,
  reloadFn?: () => void,
  nowMs: number = Date.now()
): boolean {
  const store =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
      ? (() => {
          try {
            return window.sessionStorage;
          } catch {
            return null;
          }
        })()
      : null;

  try {
    const rawLast = store?.getItem(CHUNK_RELOAD_STORAGE_KEY);
    const lastMs = rawLast ? Number.parseInt(rawLast, 10) : 0;
    if (Number.isFinite(lastMs) && lastMs > 0 && nowMs - lastMs < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    store?.setItem(CHUNK_RELOAD_STORAGE_KEY, String(nowMs));
  } catch {
    // Private browsing or blocked sessionStorage — do not loop reloads
    return false;
  }

  if (reloadFn) {
    reloadFn();
  } else if (typeof window !== 'undefined') {
    window.location.reload();
  }
  return true;
}

/**
 * Wraps React.lazy with one short retry for transient network blips and a
 * single guarded reload when a stale deploy chunk hash returns 404.
 */
export function lazyWithRetry<T extends ComponentType<Record<string, never>>>(
  importer: () => Promise<{ default: T }>,
  retryDelayMs = 350
): LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await importer();
    } catch (firstError) {
      if (!isChunkLoadError(firstError)) {
        throw firstError;
      }

      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, retryDelayMs);
      });

      try {
        return await importer();
      } catch (secondError) {
        if (isChunkLoadError(secondError) && attemptSingleChunkReload()) {
          return new Promise<{ default: T }>(() => {
            // Keep Suspense fallback visible while the browser reloads cleanly
          });
        }
        throw secondError;
      }
    }
  });
}
