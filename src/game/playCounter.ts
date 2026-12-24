const NAMESPACE = 'ravikishansingh-sundrift';
const KEY = 'total-plays';
const BASE_URL = 'https://abacus.jasoncameron.dev';
const LAST_KNOWN_KEY = 'sundrift_last_global_plays_v1';

function readCachedGlobalPlays(): number | null {
  try {
    const raw = localStorage.getItem(LAST_KNOWN_KEY);
    if (!raw) return null;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

function writeCachedGlobalPlays(value: number): void {
  try {
    localStorage.setItem(LAST_KNOWN_KEY, String(value));
  } catch {
    // ignore storage errors
  }
}

async function fetchJsonWithRetry(url: string, retries = 1): Promise<{ status: number; value: number | null }> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6500);
    try {
      const res = await fetch(`${url}?t=${Date.now()}`, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (res.status === 404) return { status: 404, value: 0 };
      if (!res.ok) continue;
      const data = (await res.json()) as { value?: unknown };
      const num = typeof data.value === 'number' && Number.isFinite(data.value) ? Math.floor(data.value) : null;
      return { status: res.status, value: num };
    } catch {
      window.clearTimeout(timer);
      if (attempt < retries) {
        await new Promise((r) => window.setTimeout(r, 450));
      }
    }
  }
  return { status: 0, value: null };
}

export function getInitialCachedPlays(): number | null {
  return readCachedGlobalPlays();
}

/**
 * Reads the shared global play count from Abacus (Redis/Valkey atomic counter).
 * Uses cache-busting query string, AbortController timeout, and automatic retry.
 */
export async function fetchGlobalTotalPlays(): Promise<number | null> {
  const result = await fetchJsonWithRetry(`${BASE_URL}/get/${NAMESPACE}/${KEY}`, 1);
  if (result.value !== null) {
    const prev = readCachedGlobalPlays() ?? 0;
    const best = Math.max(prev, result.value);
    writeCachedGlobalPlays(best);
    return best;
  }
  return null;
}

/**
 * Atomically increments the global play counter when a player launches a run.
 */
export async function incrementGlobalTotalPlays(): Promise<number | null> {
  const result = await fetchJsonWithRetry(`${BASE_URL}/hit/${NAMESPACE}/${KEY}`, 1);
  if (result.value !== null) {
    writeCachedGlobalPlays(result.value);
    return result.value;
  }
  return null;
}
