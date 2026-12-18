const PREFIX = "mmbs_cache_";

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export interface CacheOptions {
  cacheEmpty?: boolean;
}

export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  fallback: T,
  ttlMs = 5 * 60 * 1000,
  options?: CacheOptions
): Promise<T> {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw) as CacheEntry<T>;
      if (Date.now() < parsed.expiresAt) {
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const fresh = await fetcher();
    if (Array.isArray(fresh) && fresh.length === 0 && !options?.cacheEmpty) {
      return fallback;
    }
    try {
      const entry: CacheEntry<T> = {
        data: fresh,
        expiresAt: Date.now() + ttlMs,
      };
      localStorage.setItem(PREFIX + key, JSON.stringify(entry));
    } catch {
      // Ignore storage write errors
    }
    return fresh;
  } catch {
    return fallback;
  }
}

export function invalidateCache(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Ignore storage errors
  }
}
