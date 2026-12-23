/**
 * API Service Layer (FastAPI Integration Ready + Demo Fallback Mode)
 *
 * Isolates all network boundaries from UI components. When VITE_API_BASE_URL
 * is not configured, every call cleanly falls back to local demonstration
 * state persisted in localStorage.
 *
 * Intended AWS Lambda Low-Stock Alert backend workflow:
 *   NGO updates inventory
 *     -> FastAPI persists updated stock in PostgreSQL
 *     -> FastAPI invokes AWS Lambda server-side
 *     -> Lambda evaluates threshold & stores/emits low-stock alert
 *     -> Frontend fetches alerts via GET /api/alerts/low-stock
 *
 * IMPORTANT: Do NOT invoke AWS Lambda directly from the browser and never
 * store AWS credentials or secrets in frontend code or VITE_* variables.
 */

import { InventoryStockUpdatePayload, LowStockAlert } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const isLiveApiConfigured = Boolean(API_BASE_URL);

function getAuthHeaders(): Record<string, string> {
  try {
    const raw = localStorage.getItem('warmthlink_token');
    return raw ? { Authorization: `Bearer ${raw}` } : {};
  } catch {
    return {};
  }
}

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
      ...getAuthHeaders(),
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

/**
 * Sends an inventory stock update to the FastAPI backend.
 * FastAPI persists the record in PostgreSQL and invokes AWS Lambda server-side
 * to evaluate low-stock threshold rules.
 */
export async function updateInventoryStock(
  itemId: string,
  payload: InventoryStockUpdatePayload
): Promise<{
  data: { updated?: boolean; low_stock_alert_triggered?: boolean } | null;
  mode: 'live' | 'demo';
}> {
  return apiRequest<{ updated?: boolean; low_stock_alert_triggered?: boolean }>(
    `/api/inventory/${encodeURIComponent(itemId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

/**
 * FastAPI backend response shape for low-stock alerts produced by AWS Lambda.
 */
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

/**
 * Fetches low-stock alerts processed by the FastAPI + PostgreSQL + AWS Lambda pipeline.
 * Returns normalized LowStockAlert objects in live mode, or { data: null, mode: 'demo' }
 * when no backend URL is configured.
 */
export async function fetchLowStockAlerts(
  ngoId?: string
): Promise<{ data: LowStockAlert[] | null; mode: 'live' | 'demo' }> {
  const query = ngoId ? `?ngo_id=${encodeURIComponent(ngoId)}` : '';
  const result = await apiRequest<FastApiLowStockAlert[]>(
    `/api/alerts/low-stock${query}`,
    { method: 'GET' }
  );

  if (result.mode === 'demo' || !result.data) {
    return { data: null, mode: 'demo' };
  }

  const normalized: LowStockAlert[] = result.data.map((alert) => {
    const deficit = Math.max(0, alert.min_threshold - alert.available_stock);
    return {
      id: alert.id,
      inventoryItemId: alert.inventory_item_id,
      itemName: alert.item_name,
      ngoId: alert.ngo_id,
      ngoName: alert.ngo_name,
      availableStock: alert.available_stock,
      minThreshold: alert.min_threshold,
      deficit,
      message:
        alert.message ||
        `Available stock is below minimum threshold. Restock at least ${deficit} units soon.`,
      source: 'backend',
      triggeredAt: alert.triggered_at,
    };
  });

  return { data: normalized, mode: 'live' };
}
