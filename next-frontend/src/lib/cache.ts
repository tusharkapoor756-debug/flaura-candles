interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

/**
 * In-memory TTL cache with singleflight (stampede protection).
 * Under 100k+ traffic spikes, concurrent cache misses share a single upstream query.
 */
export async function cachedFetch<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const existing = store.get(key) as CacheEntry<T> | undefined;
  if (existing && existing.expiresAt > now) {
    return existing.value;
  }

  const pending = inflight.get(key) as Promise<T> | undefined;
  if (pending) {
    return pending;
  }

  const promise = loader()
    .then((value) => {
      store.set(key, { value, expiresAt: Date.now() + ttlMs });
      inflight.delete(key);
      return value;
    })
    .catch((err) => {
      inflight.delete(key);
      if (existing) {
        // Stale-if-error fallback to keep storefront alive during transient DB blips
        return existing.value;
      }
      throw err;
    });

  inflight.set(key, promise);
  return promise;
}

export function invalidateCache(key: string): void {
  store.delete(key);
  inflight.delete(key);
}
