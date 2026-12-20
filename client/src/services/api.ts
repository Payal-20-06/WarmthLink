import type { LowStockAlert } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getAccessToken(): string | null {
  return localStorage.getItem('warmthlink_access_token_v1');
}

export function setAccessToken(token: string): void {
  localStorage.setItem('warmthlink_access_token_v1', token);
}

export function clearAccessToken(): void {
  localStorage.removeItem('warmthlink_access_token_v1');
}

function getErrorMessage(body: any, fallback: string): string {
  const detail = body?.detail ?? body?.message;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg || 'Invalid input').join(', ');
  return fallback;
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}, authenticated = false): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (authenticated) {
    const token = getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  } catch {
    throw new Error(`Cannot connect to WarmthLink API at ${API_BASE_URL}. Make sure the FastAPI server is running.`);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(getErrorMessage(body, `Request failed (${response.status})`), response.status);
  }
  return body as T;
}

export function unwrapData<T>(response: any): T {
  return (response?.data ?? response) as T;
}


export async function uploadImage(file: File): Promise<{ url: string; public_id: string }> {
  const form = new FormData();
  form.append('file', file);
  const response = await apiRequest<any>('/uploads/image', { method: 'POST', body: form }, true);
  return unwrapData<{ url: string; public_id: string }>(response);
}



interface FastApiLowStockAlert {
  id: string;
  inventory_item_id: string;
  item_name: string;
  ngo_id: string;
  ngo_name: string;
  available_stock: number;
  min_threshold: number;
  message?: string;
  triggered_at: string;
}

export async function fetchLowStockAlerts(ngoId?: string): Promise<LowStockAlert[]> {
  const query = ngoId ? `?ngo_id=${encodeURIComponent(ngoId)}` : '';

  const response = await apiRequest<any>(
    `/alerts/low-stock${query}`,
    { method: 'GET' },
    true
  );

  const alerts = unwrapData<FastApiLowStockAlert[]>(response);

  if (!Array.isArray(alerts)) {
    throw new Error('Invalid low-stock alerts response from API.');
  }

  return alerts.map((alert) => ({
    id: String(alert.id),
    inventoryItemId: String(alert.inventory_item_id),
    itemName: alert.item_name,
    ngoId: String(alert.ngo_id),
    ngoName: alert.ngo_name,
    availableStock: Number(alert.available_stock),
    minThreshold: Number(alert.min_threshold),
    deficit: Math.max(0, Number(alert.min_threshold) - Number(alert.available_stock)),
    message: alert.message || 'Available stock is below the minimum threshold.',
    source: 'backend',
    triggeredAt: alert.triggered_at,
  }));
}
