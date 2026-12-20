import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_LOW_STOCK_ALERTS,
  INITIAL_DELIVERIES,
  INITIAL_DONATIONS,
  INITIAL_INVENTORY,
  INITIAL_NGOS,
  INITIAL_REQUESTS,
  INITIAL_TRANSFERS,
  INITIAL_VOLUNTEERS,
} from '../data/mockData';
import {
  fetchLowStockAlerts,
  isLiveApiConfigured,
  updateInventoryStock,
} from '../services/api';
import {
  CommunityRequest,
  DeliveryStatus,
  DeliveryTask,
  DonationRecord,
  InventoryItem,
  ItemCategory,
  LowStockAlert,
  NGOProfile,
  ResourceTransfer,
  ToastMessage,
  UrgencyLevel,
  VolunteerRecord,
} from '../types';

const STORE_KEY = 'warmthlink_demo_store_v1';

interface PersistedState {
  ngos: NGOProfile[];
  inventory: InventoryItem[];
  requests: CommunityRequest[];
  transfers: ResourceTransfer[];
  deliveries: DeliveryTask[];
  donations: DonationRecord[];
  volunteers: VolunteerRecord[];
}

interface StoreContextValue extends PersistedState {
  toasts: ToastMessage[];
  lowStockAlerts: LowStockAlert[];
  alertsMode: 'demo' | 'live';
  refreshLowStockAlerts: (ngoId?: string) => Promise<void>;
  notify: (title: string, tone?: ToastMessage['tone'], description?: string) => void;
  dismissToast: (id: string) => void;
  addInventoryItem: (
    item: Omit<InventoryItem, 'id' | 'updatedAt'>
  ) => void;
  updateInventoryItem: (id: string, patch: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  submitCommunityRequest: (payload: {
    communityName: string;
    location: string;
    region: string;
    familiesAffected: number;
    category: ItemCategory;
    quantityRequired: number;
    urgency: UrgencyLevel;
    description: string;
    reportedBy: string;
    imageUrl?: string;
  }) => void;
  updateRequestStatus: (
    id: string,
    status: CommunityRequest['status'],
    assignedNgo?: { id: string; name: string }
  ) => void;
  allocateMatch: (params: {
    requestId: string;
    inventoryItemId: string;
    quantity: number;
    ngoId: string;
    ngoName: string;
  }) => void;
  createTransferRequest: (payload: {
    fromNgoId: string;
    fromNgoName: string;
    toNgoId: string;
    toNgoName: string;
    category: ItemCategory;
    itemName: string;
    quantity: number;
    reason: string;
  }) => void;
  updateTransferStatus: (
    id: string,
    status: ResourceTransfer['status']
  ) => void;
  updateDeliveryStatus: (
    id: string,
    status: DeliveryStatus,
    proofImageUrl?: string,
    notes?: string
  ) => void;
  submitDonation: (payload: {
    donorId: string;
    donorName: string;
    category: ItemCategory;
    itemDescription: string;
    quantity: number;
    location: string;
    targetNgoName: string;
    imageUrl?: string;
  }) => void;
  updateNgoVerification: (
    id: string,
    status: NGOProfile['verificationStatus']
  ) => void;
  updateVolunteerVerification: (
    id: string,
    status: VolunteerRecord['status']
  ) => void;
  resetDemoData: () => void;
}

const DEFAULT_STATE: PersistedState = {
  ngos: INITIAL_NGOS,
  inventory: INITIAL_INVENTORY,
  requests: INITIAL_REQUESTS,
  transfers: INITIAL_TRANSFERS,
  deliveries: INITIAL_DELIVERIES,
  donations: INITIAL_DONATIONS,
  volunteers: INITIAL_VOLUNTEERS,
};

const StoreContext = createContext<StoreContextValue | null>(null);

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function nowStamp() {
  const now = new Date();
  return `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        return JSON.parse(saved) as PersistedState;
      }
    } catch {
      // Fallback to default seed data
    }
    return DEFAULT_STATE;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [backendAlerts, setBackendAlerts] = useState<LowStockAlert[] | null>(null);
  const [alertsMode, setAlertsMode] = useState<'demo' | 'live'>('demo');

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., large preview data URLs)
    }
  }, [state]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (
    title: string,
    tone: ToastMessage['tone'] = 'success',
    description?: string
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, tone, description }]);
    window.setTimeout(() => {
      dismissToast(id);
    }, 3600);
  };

  const refreshLowStockAlerts = useCallback(async (ngoId?: string) => {
    if (!isLiveApiConfigured) {
      setBackendAlerts(null);
      setAlertsMode('demo');
      return;
    }
    try {
      const result = await fetchLowStockAlerts(ngoId);
      if (result.mode === 'live' && result.data) {
        setBackendAlerts(result.data);
        setAlertsMode('live');
      }
    } catch {
      setBackendAlerts(null);
      setAlertsMode('demo');
    }
  }, []);

  useEffect(() => {
    if (isLiveApiConfigured) {
      void refreshLowStockAlerts('ngo-1');
    }
  }, [refreshLowStockAlerts]);

  const lowStockAlerts = useMemo<LowStockAlert[]>(() => {
    if (alertsMode === 'live' && backendAlerts) {
      return backendAlerts;
    }

    const derivedAlerts: LowStockAlert[] = state.inventory
      .filter((item) => item.ngoId === 'ngo-1' && item.available < item.minThreshold)
      .map((item) => {
        const deficit = item.minThreshold - item.available;
        return {
          id: `demo-inv-alert-${item.id}`,
          inventoryItemId: item.id,
          itemName: item.name,
          ngoId: item.ngoId,
          ngoName: item.ngoName,
          availableStock: item.available,
          minThreshold: item.minThreshold,
          deficit,
          message: `Available stock is below the minimum threshold. Restock at least ${deficit} ${deficit === 1 ? 'unit' : 'units'} soon.`,
          source: 'demo',
          triggeredAt: item.updatedAt,
        };
      });

    return [...DEMO_LOW_STOCK_ALERTS, ...derivedAlerts];
  }, [alertsMode, backendAlerts, state.inventory]);

  const addInventoryItem = (item: Omit<InventoryItem, 'id' | 'updatedAt'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: `inv-${Date.now()}`,
      updatedAt: todayIso(),
    };
    setState((prev) => ({ ...prev, inventory: [newItem, ...prev.inventory] }));
    if (newItem.available < newItem.minThreshold) {
      notify(
        'Low-stock alert triggered',
        'warning',
        `${newItem.name}: ${newItem.available} available (min threshold ${newItem.minThreshold}).`
      );
    } else {
      notify('Inventory item added', 'success', `${item.name} (${item.available} available)`);
    }
  };

  const updateInventoryItem = (id: string, patch: Partial<InventoryItem>) => {
    let updatedItem: InventoryItem | undefined;
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((it) => {
        if (it.id !== id) return it;
        updatedItem = { ...it, ...patch, updatedAt: todayIso() };
        return updatedItem;
      }),
    }));

    if (isLiveApiConfigured) {
      void updateInventoryStock(id, {
        available: patch.available,
        reserved: patch.reserved,
        distributed: patch.distributed,
        min_threshold: patch.minThreshold,
        name: patch.name,
        category: patch.category,
        location: patch.location,
        condition: patch.condition,
      })
        .then(() => refreshLowStockAlerts('ngo-1'))
        .catch(() => {
          notify('Backend sync unavailable', 'warning', 'Saved in local demo mode.');
        });
    }

    if (updatedItem && updatedItem.available < updatedItem.minThreshold) {
      notify(
        'Low-stock alert triggered',
        'warning',
        `${updatedItem.name}: ${updatedItem.available} available (min threshold ${updatedItem.minThreshold}).`
      );
    } else {
      notify('Inventory updated', 'info');
    }
  };

  const deleteInventoryItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((it) => it.id !== id),
    }));
    notify('Inventory item removed', 'warning');
  };

  const submitCommunityRequest: StoreContextValue['submitCommunityRequest'] = (payload) => {
    const newReq: CommunityRequest = {
      ...payload,
      id: `req-${Math.floor(110 + Math.random() * 880)}`,
      quantityAllocated: 0,
      status: 'Pending Verification',
      reportedAt: todayIso(),
    };
    setState((prev) => ({ ...prev, requests: [newReq, ...prev.requests] }));
    notify(
      'Community need submitted',
      'success',
      'Queued for admin verification (demo data).'
    );
  };

  const updateRequestStatus: StoreContextValue['updateRequestStatus'] = (
    id,
    status,
    assignedNgo
  ) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              ...(assignedNgo
                ? { assignedNgoId: assignedNgo.id, assignedNgoName: assignedNgo.name }
                : {}),
            }
          : r
      ),
    }));
    notify(`Request marked ${status}`, status === 'Rejected' ? 'warning' : 'success');
  };

  const allocateMatch: StoreContextValue['allocateMatch'] = ({
    requestId,
    inventoryItemId,
    quantity,
    ngoId,
    ngoName,
  }) => {
    setState((prev) => {
      const targetReq = prev.requests.find((r) => r.id === requestId);
      const targetInv = prev.inventory.find((i) => i.id === inventoryItemId);
      if (!targetReq || !targetInv) return prev;

      const qty = Math.min(quantity, targetInv.available);
      if (qty <= 0) return prev;

      const updatedInv = prev.inventory.map((it) =>
        it.id === inventoryItemId
          ? {
              ...it,
              available: it.available - qty,
              reserved: it.reserved + qty,
              updatedAt: todayIso(),
            }
          : it
      );

      const newAllocated = targetReq.quantityAllocated + qty;
      const updatedReqs = prev.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              quantityAllocated: newAllocated,
              status:
                newAllocated >= r.quantityRequired
                  ? ('Approved' as const)
                  : ('Matched' as const),
              assignedNgoId: ngoId,
              assignedNgoName: ngoName,
            }
          : r
      );

      const newDelivery: DeliveryTask = {
        id: `del-${Date.now().toString().slice(-4)}`,
        requestId: targetReq.id,
        communityName: targetReq.communityName,
        location: targetReq.location,
        ngoName,
        volunteerId: 'vol-1',
        volunteerName: 'Rohan Mehta',
        category: targetReq.category,
        quantity: qty,
        status: 'Assigned',
        urgency: targetReq.urgency,
        scheduledDate: todayIso(),
        updatedAt: nowStamp(),
        notes: `Allocated from ${targetInv.name}.`,
      };

      return {
        ...prev,
        inventory: updatedInv,
        requests: updatedReqs,
        deliveries: [newDelivery, ...prev.deliveries],
      };
    });

    notify(
      'Resources allocated',
      'success',
      `${quantity} units reserved and assigned for delivery.`
    );
  };

  const createTransferRequest: StoreContextValue['createTransferRequest'] = (payload) => {
    const newTransfer: ResourceTransfer = {
      ...payload,
      id: `trf-${Date.now().toString().slice(-4)}`,
      status: 'Requested',
      requestedAt: todayIso(),
    };
    setState((prev) => ({ ...prev, transfers: [newTransfer, ...prev.transfers] }));
    notify('Transfer request sent', 'success', `${payload.quantity} ${payload.category} requested.`);
  };

  const updateTransferStatus: StoreContextValue['updateTransferStatus'] = (
    id,
    status
  ) => {
    setState((prev) => {
      const target = prev.transfers.find((t) => t.id === id);
      let updatedInv = prev.inventory;

      if (target && (status === 'Reserved' || status === 'Approved')) {
        updatedInv = prev.inventory.map((it) => {
          if (it.ngoId === target.fromNgoId && it.category === target.category && it.available >= target.quantity) {
            return {
              ...it,
              available: it.available - target.quantity,
              reserved: it.reserved + target.quantity,
              updatedAt: todayIso(),
            };
          }
          return it;
        });
      }

      return {
        ...prev,
        inventory: updatedInv,
        transfers: prev.transfers.map((t) => (t.id === id ? { ...t, status } : t)),
      };
    });

    notify(`Transfer ${status.toLowerCase()}`, status === 'Rejected' ? 'warning' : 'success');
  };

  const updateDeliveryStatus: StoreContextValue['updateDeliveryStatus'] = (
    id,
    status,
    proofImageUrl,
    notes
  ) => {
    setState((prev) => ({
      ...prev,
      deliveries: prev.deliveries.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              updatedAt: nowStamp(),
              ...(proofImageUrl ? { proofImageUrl } : {}),
              ...(notes !== undefined ? { notes } : {}),
            }
          : d
      ),
    }));
    notify('Delivery status updated', 'success', `Now marked as ${status}.`);
  };

  const submitDonation: StoreContextValue['submitDonation'] = (payload) => {
    const record: DonationRecord = {
      ...payload,
      id: `don-${Date.now().toString().slice(-4)}`,
      status: 'Pledged',
      createdAt: todayIso(),
    };
    setState((prev) => ({ ...prev, donations: [record, ...prev.donations] }));
    notify(
      'Donation pledged',
      'success',
      `${payload.quantity} ${payload.category} registered for ${payload.targetNgoName}.`
    );
  };

  const updateNgoVerification: StoreContextValue['updateNgoVerification'] = (
    id,
    status
  ) => {
    setState((prev) => ({
      ...prev,
      ngos: prev.ngos.map((n) =>
        n.id === id
          ? { ...n, verificationStatus: status, verified: status === 'Verified' }
          : n
      ),
    }));
    notify('NGO status updated', status === 'Verified' ? 'success' : 'warning');
  };

  const updateVolunteerVerification: StoreContextValue['updateVolunteerVerification'] = (
    id,
    status
  ) => {
    setState((prev) => ({
      ...prev,
      volunteers: prev.volunteers.map((v) => (v.id === id ? { ...v, status } : v)),
    }));
    notify('Volunteer verification updated', 'success');
  };

  const resetDemoData = () => {
    setState(DEFAULT_STATE);
    localStorage.removeItem(STORE_KEY);
    notify('Demo data reset', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        toasts,
        lowStockAlerts,
        alertsMode,
        refreshLowStockAlerts,
        notify,
        dismissToast,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        submitCommunityRequest,
        updateRequestStatus,
        allocateMatch,
        createTransferRequest,
        updateTransferStatus,
        updateDeliveryStatus,
        submitDonation,
        updateNgoVerification,
        updateVolunteerVerification,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
