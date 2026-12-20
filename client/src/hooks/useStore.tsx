import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiRequest, unwrapData, fetchLowStockAlerts } from '../services/api';
import { useAuth } from './useAuth';
import {
  CommunityRequest, DeliveryStatus, DeliveryTask, DonationRecord, InventoryItem, LowStockAlert,
  ItemCategory, NGOProfile, ResourceTransfer, ToastMessage, UrgencyLevel, VolunteerRecord,
} from '../types';

interface PersistedState {
  ngos: NGOProfile[]; inventory: InventoryItem[]; requests: CommunityRequest[];
  transfers: ResourceTransfer[]; deliveries: DeliveryTask[]; donations: DonationRecord[];
  volunteers: VolunteerRecord[];
}
interface StoreContextValue extends PersistedState {
  loading: boolean; analytics: Record<string, number>; toasts: ToastMessage[]; lowStockAlerts: LowStockAlert[] | null;
  notify: (title: string, tone?: ToastMessage['tone'], description?: string) => void;
  dismissToast: (id: string) => void;
  refresh: () => Promise<void>;
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'updatedAt'>) => void;
  updateInventoryItem: (id: string, patch: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  submitCommunityRequest: (payload: { communityName: string; location: string; region: string; familiesAffected: number; category: ItemCategory; quantityRequired: number; urgency: UrgencyLevel; description: string; reportedBy: string; imageUrl?: string }) => void;
  updateRequestStatus: (id: string, status: CommunityRequest['status'], assignedNgo?: { id: string; name: string }) => void;
  allocateMatch: (params: { requestId: string; inventoryItemId: string; quantity: number; ngoId: string; ngoName: string }) => void;
  createTransferRequest: (payload: { fromNgoId: string; fromNgoName: string; toNgoId: string; toNgoName: string; category: ItemCategory; itemName: string; quantity: number; reason: string; inventoryItemId?: string }) => void;
  updateTransferStatus: (id: string, status: ResourceTransfer['status']) => void;
  updateDeliveryStatus: (id: string, status: DeliveryStatus, proofImageUrl?: string, notes?: string) => void;
  assignDelivery: (allocationId: string, volunteerUserId: string) => void;
  submitDonation: (payload: { donorId: string; donorName: string; category: ItemCategory; itemDescription: string; quantity: number; location: string; targetNgoName: string; imageUrl?: string }) => void;
  updateNgoVerification: (id: string, status: NGOProfile['verificationStatus']) => void;
  updateVolunteerVerification: (id: string, status: VolunteerRecord['status']) => void;
}
const emptyState: PersistedState = { ngos: [], inventory: [], requests: [], transfers: [], deliveries: [], donations: [], volunteers: [] };
const StoreContext = createContext<StoreContextValue | null>(null);
const arr = (response: any): any[] => { const value = unwrapData<any>(response); return Array.isArray(value) ? value : []; };
const stamp = (value: any) => value ? String(value).slice(0, 10) : new Date().toISOString().slice(0, 10);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useAuth();
  const [state, setState] = useState<PersistedState>(emptyState);
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<Record<string, number>>({});
  const [lowStockAlerts, setLowStockAlerts] = useState<LowStockAlert[] | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const refreshVersion = useRef(0);
  const lastUserId = useRef<string | null>(null);

  const dismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));
  const notify = (title: string, tone: ToastMessage['tone'] = 'success', description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts(prev => [...prev.slice(-3), { id, title, tone, description }]);
    window.setTimeout(() => dismissToast(id), 3600);
  };

  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current;
    if (!user) { lastUserId.current = null; setState(emptyState); setAnalytics({}); setLowStockAlerts(null); setLoading(false); return; }
    // Never keep the previous account's dashboard data visible while a different account loads.
    if (lastUserId.current !== user.id) {
      lastUserId.current = user.id;
      setState(emptyState);
      setAnalytics({});
      setLowStockAlerts(null);
    }
    setLoading(true);
    const role = user.role;
    const analyticsEndpoint = role === 'admin' ? '/analytics/admin' : role === 'ngo' ? '/analytics/ngo' : null;
    const analyticsPromise = analyticsEndpoint ? apiRequest(analyticsEndpoint, {}, true) : Promise.resolve(null);
    const lowStockAlertsPromise = ['ngo', 'admin'].includes(role) ? fetchLowStockAlerts() : Promise.resolve(null);
    const jobs: Record<string, Promise<any>> = {
      ngos: apiRequest('/ngos', {}, true),
      requests: apiRequest('/requests', {}, true),
    };
    if (['ngo', 'admin'].includes(role)) jobs.inventory = apiRequest('/inventory', {}, true);
    if (['ngo', 'admin'].includes(role)) jobs.transfers = apiRequest('/transfers', {}, true);
    if (['ngo', 'volunteer', 'community', 'admin'].includes(role)) jobs.deliveries = apiRequest('/deliveries', {}, true);
    if (['donor', 'admin'].includes(role)) jobs.donations = apiRequest('/donations', {}, true);
    if (['ngo', 'admin'].includes(role)) jobs.volunteers = apiRequest('/volunteers', {}, true);
    try {
      const results = await Promise.all(Object.entries(jobs).map(async ([key, promise]) => {
        try { return [key, arr(await promise)] as const; }
        catch (error) { console.error(`WarmthLink ${key} request failed`, error); return [key, []] as const; }
      }));
      if (version !== refreshVersion.current) return;
      const raw: Record<string, any[]> = Object.fromEntries(results);
      try { const analyticsResponse = await analyticsPromise; if (version === refreshVersion.current) setAnalytics(analyticsResponse ? (unwrapData<any>(analyticsResponse) || {}) : {}); }
      catch (error) { console.error('WarmthLink analytics request failed', error); setAnalytics({}); }
      try {
        const alerts = await lowStockAlertsPromise;
        if (version === refreshVersion.current) setLowStockAlerts(alerts);
      } catch (error) {
        console.error('WarmthLink low-stock alerts request failed', error);
        if (version === refreshVersion.current) setLowStockAlerts(null);
      }
      const ngos: NGOProfile[] = (raw.ngos || []).map(x => ({
        id: String(x.id), userId: String(x.user_id || ''), name: x.organization_name || x.name || 'NGO', region: x.city || x.region || '',
        contactPerson: x.contact_person || '', email: x.email || '', phone: x.phone || '',
        verified: x.verification_status === 'Verified', verificationStatus: x.verification_status || 'Pending Review',
        activeVolunteers: x.active_volunteers || 0, familiesServed: x.families_served || 0,
        storageCapacity: x.storage_capacity || 0, joinedDate: stamp(x.joined_date), specialization: x.specialization || 'Winter Relief',
      }));
      const inventory: InventoryItem[] = (raw.inventory || []).map(x => ({
        id: String(x.id), ngoId: String(x.ngo_id), ngoName: x.ngo_name || '', name: x.item_name || x.name || '',
        category: x.category, available: Number(x.available_quantity || 0), reserved: Number(x.reserved_quantity || 0),
        distributed: Number(x.distributed_quantity || 0), minThreshold: Number(x.min_threshold || 0),
        location: x.location || '', condition: x.condition || 'New', updatedAt: stamp(x.updated_at),
      }));
      const requests: CommunityRequest[] = (raw.requests || []).map(x => ({
        id: String(x.id), communityName: x.community_name || 'Community', location: x.location || x.address || x.city || '',
        region: x.city || '', familiesAffected: Number(x.families_affected || 1), category: x.category,
        quantityRequired: Number(x.quantity || 0), quantityAllocated: Number(x.quantity_allocated || 0),
        urgency: x.urgency || 'Medium', status: x.status, description: x.description || '',
        reportedBy: x.reported_by || 'Community', reportedAt: stamp(x.reported_at), imageUrl: x.image_url || undefined,
      }));
      const transfers: ResourceTransfer[] = (raw.transfers || []).map(x => ({
        id: String(x.id), fromNgoId: String(x.from_ngo_id), fromNgoName: x.from_ngo_name || '',
        toNgoId: String(x.to_ngo_id), toNgoName: x.to_ngo_name || '', category: x.category || 'Other Essentials',
        itemName: x.item_name || '', quantity: Number(x.quantity || 0), status: x.status,
        requestedAt: stamp(x.requested_at), reason: x.reason || '',
      }));
      const deliveries: DeliveryTask[] = (raw.deliveries || []).map(x => ({
        id: String(x.id), allocationId: String(x.allocation_id || ''), requestId: String(x.request_id || ''), communityName: x.community_name || 'Community',
        location: x.location || '', ngoName: x.ngo_name || '', volunteerId: String(x.volunteer_user_id || ''),
        volunteerName: x.volunteer_name || 'Unassigned', category: x.category || 'Other Essentials',
        quantity: Number(x.quantity || 0), status: x.status, urgency: x.urgency || 'Medium',
        scheduledDate: stamp(x.scheduled_date), updatedAt: stamp(x.updated_at), notes: x.notes || '',
      }));
      const donations: DonationRecord[] = (raw.donations || []).map(x => ({
        id: String(x.id), donorId: String(x.donor_id || ''), donorName: x.donor_name || '',
        category: x.category || 'Other Essentials', itemDescription: x.item_description || '',
        quantity: Number(x.quantity || 0), location: x.location || x.city || '', targetNgoName: x.target_ngo_name || '',
        status: x.status, createdAt: stamp(x.created_at), imageUrl: x.image_url || undefined,
      }));
      const volunteers: VolunteerRecord[] = (raw.volunteers || []).map(x => ({
        id: String(x.id), name: x.name, email: x.email || '', region: x.region || '',
        completedDeliveries: Number(x.completed_deliveries || 0), activeTasks: Number(x.active_tasks || 0),
        status: x.status === 'Verified' ? 'Verified' : 'Pending Review', joinedDate: stamp(x.joined_date),
        vehicleType: x.vehicle_type || 'Not specified',
      }));
      if (version === refreshVersion.current) setState({ ngos, inventory, requests, transfers, deliveries, donations, volunteers });
    } finally { if (version === refreshVersion.current) setLoading(false); }
  }, [user?.id, user?.role]);

  useEffect(() => { localStorage.removeItem('warmthlink_demo_store_v1'); }, []);
  useEffect(() => { if (!authLoading) void refresh(); }, [authLoading, refresh]);
  const run = async (task: () => Promise<any>, success: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
    try { await task(); await refresh(); notify(success, tone, description); }
    catch (error) { notify('Action failed', 'error', error instanceof Error ? error.message : 'Please try again.'); }
  };

  const addInventoryItem: StoreContextValue['addInventoryItem'] = item => {
    void run(() => apiRequest('/inventory', { method: 'POST', body: JSON.stringify({
      item_name: item.name, category: item.category, total_quantity: item.available + item.reserved,
      distributed_quantity: item.distributed, min_threshold: item.minThreshold, location: item.location, condition: item.condition,
    }) }, true), 'Inventory item added', `${item.name} saved to PostgreSQL.`);
  };
  const updateInventoryItem: StoreContextValue['updateInventoryItem'] = (id, patch) => {
    const body: any = {};
    if (patch.name !== undefined) body.item_name = patch.name;
    if (patch.category !== undefined) body.category = patch.category;
    if (patch.available !== undefined || patch.reserved !== undefined || patch.distributed !== undefined) {
      const current = state.inventory.find(x => x.id === id);
      const available = patch.available ?? current?.available ?? 0;
      const reserved = patch.reserved ?? current?.reserved ?? 0;
      const distributed = patch.distributed ?? current?.distributed ?? 0;
      body.total_quantity = available + reserved;
      body.distributed_quantity = distributed;
    }
    if (patch.minThreshold !== undefined) body.min_threshold = patch.minThreshold;
    if (patch.location !== undefined) body.location = patch.location;
    if (patch.condition !== undefined) body.condition = patch.condition;
    void run(() => apiRequest(`/inventory/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, true), 'Inventory updated');
  };
  const deleteInventoryItem = (id: string) => void run(() => apiRequest(`/inventory/${id}`, { method: 'DELETE' }, true), 'Inventory item removed');

  const submitCommunityRequest: StoreContextValue['submitCommunityRequest'] = p => {
    void run(() => apiRequest('/requests', { method: 'POST', body: JSON.stringify({
      community_name: p.communityName, item_name: p.category, category: p.category, quantity: p.quantityRequired,
      families_affected: p.familiesAffected, urgency: p.urgency, city: p.region, address: p.location,
      description: p.description, image_url: null,
    }) }, true), 'Community need submitted', 'Request saved and queued for admin verification.');
  };
  const updateRequestStatus: StoreContextValue['updateRequestStatus'] = (id, status) => {
    void run(() => apiRequest(`/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, true), `Request marked ${status}`);
  };
  const allocateMatch: StoreContextValue['allocateMatch'] = p => {
    void run(() => apiRequest('/matching/allocate', { method: 'POST', body: JSON.stringify({ request_id: p.requestId, inventory_id: p.inventoryItemId, quantity: p.quantity }) }, true), 'Resources allocated', `${p.quantity} units reserved and delivery created.`);
  };
  const createTransferRequest: StoreContextValue['createTransferRequest'] = p => {
    if (!p.inventoryItemId) { notify('Cannot create transfer', 'error', 'No source inventory item was selected.'); return; }
    void run(() => apiRequest('/transfers', { method: 'POST', body: JSON.stringify({ to_ngo_id: p.toNgoId, inventory_id: p.inventoryItemId, quantity: p.quantity, reason: p.reason }) }, true), 'Transfer request sent');
  };
  const updateTransferStatus = (id: string, status: ResourceTransfer['status']) => {
    void run(() => apiRequest(`/transfers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, true), `Transfer ${status.toLowerCase()}`);
  };
  const updateDeliveryStatus = (id: string, status: DeliveryStatus, _proof?: string, notes?: string) => {
    void run(() => apiRequest(`/deliveries/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, notes }) }, true), 'Delivery status updated', `Now marked as ${status}.`);
  };
  const assignDelivery: StoreContextValue['assignDelivery'] = (allocationId, volunteerUserId) => {
    void run(() => apiRequest(`/deliveries/${allocationId}/assign`, { method: 'POST', body: JSON.stringify({ volunteer_user_id: volunteerUserId }) }, true), 'Volunteer assigned to delivery');
  };
  const submitDonation: StoreContextValue['submitDonation'] = p => {
    void run(() => apiRequest('/donations', { method: 'POST', body: JSON.stringify({ item_name: p.category, category: p.category, quantity: p.quantity, city: p.location, target_ngo_name: p.targetNgoName, notes: p.itemDescription, image_url: null }) }, true), 'Donation pledged', `${p.quantity} ${p.category} recorded.`);
  };
  const updateNgoVerification = (id: string, status: NGOProfile['verificationStatus']) => {
    void run(() => apiRequest(`/ngos/${id}/verification`, { method: 'PATCH', body: JSON.stringify({ status }) }, true), 'NGO verification updated');
  };
  const updateVolunteerVerification = (id: string, status: VolunteerRecord['status']) => {
    void run(() => apiRequest(`/volunteers/${id}/verification`, { method: 'PATCH', body: JSON.stringify({ status }) }, true), 'Volunteer verification updated');
  };

  return <StoreContext.Provider value={{ ...state, loading, analytics, toasts, lowStockAlerts, notify, dismissToast, refresh,
    addInventoryItem, updateInventoryItem, deleteInventoryItem, submitCommunityRequest, updateRequestStatus,
    allocateMatch, createTransferRequest, updateTransferStatus, updateDeliveryStatus, assignDelivery, submitDonation,
    updateNgoVerification, updateVolunteerVerification }}>{children}</StoreContext.Provider>;
}
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}





