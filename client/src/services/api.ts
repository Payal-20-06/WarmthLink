/**
 * API Service Layer (Demo Fallback Mode)
 *
 * Isolates all network boundaries from UI components. In this standalone
 * frontend preview, no live backend server is connected, so every call
 * cleanly falls back to local demonstration state persisted in localStorage.
 * Configure VITE_API_BASE_URL to connect an external Express/REST backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const isLiveApiConfigured = Boolean(API_BASE_URL);

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; mode: 'live' | 'demo' }> {
  if (!API_BASE_URL) {
    return { data: null, mode: 'demo' };
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  const data = (await response.json()) as T;
  return { data, mode: 'live' };
}
