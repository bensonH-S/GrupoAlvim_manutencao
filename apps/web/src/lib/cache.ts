const TTL_MS = 60 * 60 * 1000; // 1 hora

type CacheEntry<T> = { data: T; ts: number };

export function cacheGet<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - entry.ts > TTL_MS) {
      sessionStorage.removeItem(key);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export function cacheSet<T>(key: string, data: T) {
  const entry: CacheEntry<T> = { data, ts: Date.now() };
  sessionStorage.setItem(key, JSON.stringify(entry));
}

export const CACHE_FORMULARIO = 'alvim_formulario_chamado';
