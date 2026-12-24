const NAMESPACE = 'ravikishansingh-sundrift';
const KEY = 'total-plays';
const BASE_URL = 'https://abacus.jasoncameron.dev';

/**
 * Lightweight shared global play counter backed by Abacus (free Redis/Valkey atomic counter).
 * Gracefully returns null if offline or blocked so the UI falls back to local run count.
 */
export async function fetchGlobalTotalPlays(): Promise<number | null> {
  try {
    const res = await fetch(`${BASE_URL}/get/${NAMESPACE}/${KEY}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (res.status === 404) return 0;
    if (!res.ok) return null;
    const data = (await res.json()) as { value?: unknown };
    return typeof data.value === 'number' && Number.isFinite(data.value) ? data.value : null;
  } catch {
    return null;
  }
}

export async function incrementGlobalTotalPlays(): Promise<number | null> {
  try {
    const res = await fetch(`${BASE_URL}/hit/${NAMESPACE}/${KEY}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { value?: unknown };
    return typeof data.value === 'number' && Number.isFinite(data.value) ? data.value : null;
  } catch {
    return null;
  }
}
