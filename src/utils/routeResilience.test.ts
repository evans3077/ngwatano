import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attemptSingleChunkReload,
  isChunkLoadError,
  isTransientApiError,
  type MinimalStorage,
} from './routeResilience';

function createMemoryStorage(): MinimalStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

test('isChunkLoadError identifies browser dynamic-import and Vite preload errors', () => {
  assert.equal(
    isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/About-abc.js')),
    true
  );
  assert.equal(
    isChunkLoadError(new Error('Importing a module script failed.')),
    true
  );
  assert.equal(isChunkLoadError({ name: 'ChunkLoadError', message: 'chunk 3' }), true);
  assert.equal(isChunkLoadError(new Error('Validation failed')), false);
  assert.equal(isChunkLoadError(null), false);
});

test('isTransientApiError classifies cold-start 503/network/timeout errors but excludes aborts and 4xx', () => {
  assert.equal(isTransientApiError({ status: 503, code: 'DB_UNAVAILABLE' }), true);
  assert.equal(isTransientApiError({ status: 0, code: 'NETWORK_ERROR' }), true);
  assert.equal(isTransientApiError({ status: 408, code: 'TIMEOUT_ERROR' }), true);
  assert.equal(isTransientApiError({ status: 502 }), true);
  assert.equal(isTransientApiError({ status: 0, code: 'ABORTED' }), false);
  assert.equal(isTransientApiError({ status: 400 }), false);
  assert.equal(isTransientApiError({ status: 401 }), false);
  assert.equal(isTransientApiError({ status: 404 }), false);
});

test('attemptSingleChunkReload reloads once and throttles repeated reloads within cooldown', () => {
  const storage = createMemoryStorage();
  let reloads = 0;
  const triggerReload = () => {
    reloads += 1;
  };

  assert.equal(attemptSingleChunkReload(storage, triggerReload, 100_000), true);
  assert.equal(reloads, 1);

  // Within 15s cooldown -> must NOT reload again
  assert.equal(attemptSingleChunkReload(storage, triggerReload, 105_000), false);
  assert.equal(reloads, 1);

  // After cooldown window -> allowed again
  assert.equal(attemptSingleChunkReload(storage, triggerReload, 120_000), true);
  assert.equal(reloads, 2);
});
