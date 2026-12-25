const NAMESPACE = 'ravikishansingh-sundrift';
const KEY = 'total-plays';
const BASE_URL = 'https://abacus.jasoncameron.dev';
const LAST_KNOWN_KEY = 'sundrift_last_global_plays_v1';
const RATE_LIMIT_UNTIL_KEY = 'sundrift_abacus_rl_until_v1';

const MIN_GET_INTERVAL_MS = 20_000;
const RATE_LIMIT_BACKOFF_MS = 90_000;

let lastGetAt = 0;
let inFlightGet: Promise<number | null> | null = null;
let inFlightHit: Promise<number | null> | null = null;

function readNum(key: string): number | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

function writeNum(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(Math.floor(value)));
  } catch {
    // ignore storage errors
  }
}

function isRateLimited(): boolean {
  const until = readNum(RATE_LIMIT_UNTIL_KEY) ?? 0;
  return Date.now() < until;
}

async function fetchJsonOnce(url: string): Promise<{ status: number; value: number | null }> {
  if (isRateLimited()) return { status: 429, value: null };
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
    if (res.status === 429) {
      writeNum(RATE_LIMIT_UNTIL_KEY, Date.now() + RATE_LIMIT_BACKOFF_MS);
      return { status: 429, value: null };
    }
    if (res.status === 404) return { status: 404, value: 0 };
    if (!res.ok) return { status: res.status, value: null };
    const data = (await res.json()) as { value?: unknown };
    const num = typeof data.value === 'number' && Number.isFinite(data.value) ? Math.floor(data.value) : null;
    return { status: res.status, value: num };
  } catch {
    window.clearTimeout(timer);
    return { status: 0, value: null };
  }
}

export function getInitialCachedPlays(): number | null {
  return readNum(LAST_KNOWN_KEY);
}

/**
 * Reads shared global play count from Abacus with in-flight deduplication,
 * 20s minimum interval cooldown, and 90s HTTP 429 backoff.
 */
export async function fetchGlobalTotalPlays(): Promise<number | null> {
  const cached = readNum(LAST_KNOWN_KEY);
  const now = Date.now();
  if (now - lastGetAt < MIN_GET_INTERVAL_MS || isRateLimited()) {
    return cached;
  }
  if (inFlightGet) return inFlightGet;
  lastGetAt = now;
  inFlightGet = fetchJsonOnce(`${BASE_URL}/get/${NAMESPACE}/${KEY}`)
    .then((result) => {
      if (result.value !== null) {
        const best = Math.max(cached ?? 0, result.value);
        writeNum(LAST_KNOWN_KEY, best);
        return best;
      }
      return cached;
    })
    .finally(() => {
      inFlightGet = null;
    });
  return inFlightGet;
}

/**
 * Atomically increments the global play counter on run launch (never retries on 429!).
 */
export async function incrementGlobalTotalPlays(): Promise<number | null> {
  if (isRateLimited()) return readNum(LAST_KNOWN_KEY);
  if (inFlightHit) return inFlightHit;
  inFlightHit = fetchJsonOnce(`${BASE_URL}/hit/${NAMESPACE}/${KEY}`)
    .then((result) => {
      if (result.value !== null) {
        writeNum(LAST_KNOWN_KEY, result.value);
        lastGetAt = Date.now();
        return result.value;
      }
      return readNum(LAST_KNOWN_KEY);
    })
    .finally(() => {
      inFlightHit = null;
    });
  return inFlightHit;
}
