import React, { useMemo, useState } from 'react';
import { AlertTriangle, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DataTable, TableColumn } from '../../components/DataTable';
import { LowStockAlertCard } from '../../components/LowStockAlertCard';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { ITEM_CATEGORIES, REGIONS } from '../../data/mockData';
import { useStore } from '../../hooks/useStore';
import { InventoryItem, ItemCategory } from '../../types';

interface FormState {
  name: string;
  category: ItemCategory;
  available: string;
  reserved: string;
  distributed: string;
  minThreshold: string;
  location: string;
  condition: 'New' | 'Gently Used';
}

const EMPTY_FORM: FormState = {
  name: '',
  category: 'Blankets',
  available: '50',
  reserved: '0',
  distributed: '0',
  minThreshold: '40',
  location: REGIONS[0],
  condition: 'New',
};

export default function Inventory() {
  const {
    inventory,
    lowStockAlerts,
    alertsMode,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    notify,
  } = useStore();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<'All' | 'Low'>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const ngoItems = useMemo(
    () => inventory.filter((i) => i.ngoId === 'ngo-1'),
    [inventory]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ngoItems.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (stockFilter === 'Low' && item.available >= item.minThreshold) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [ngoItems, query, categoryFilter, stockFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setForm({
      name: item.name,
      category: item.category,
      available: String(item.available),
      reserved: String(item.reserved),
      distributed: String(item.distributed),
      minThreshold: String(item.minThreshold),
      location: item.location,
      condition: item.condition,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notify('Enter an item name', 'warning');
      return;
    }
    const payload = {
      name: form.name.trim(),
      category: form.category,
      available: Math.max(0, Number(form.available) || 0),
      reserved: Math.max(0, Number(form.reserved) || 0),
      distributed: Math.max(0, Number(form.distributed) || 0),
      minThreshold: Math.max(0, Number(form.minThreshold) || 0),
      location: form.location,
      condition: form.condition,
    };

    if (editing) {
      updateInventoryItem(editing.id, payload);
    } else {
      addInventoryItem({
        ...payload,
        ngoId: 'ngo-1',
        ngoName: 'Himalaya Care Foundation',
      });
    }
    setModalOpen(false);
  };

  const columns: TableColumn<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Item',
      render: (item) => (
        <div>
          <p className="font-semibold text-[#0b1628]">{item.name}</p>
          <p className="text-xs text-[#52657a]">
            {item.category} · {item.condition} · {item.location}
          </p>
        </div>
      ),
    },
    {
      key: 'available',
      header: 'Available',
      align: 'right',
      render: (item) => (
        <span
          className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
            item.available < item.minThreshold ? 'text-rose-700' : 'text-[#0b1628]'
          }`}
        >
          {item.available < item.minThreshold && (
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
          )}
          {item.available}
        </span>
      ),
    },
    {
      key: 'minThreshold',
      header: 'Min Threshold',
      align: 'right',
      render: (item) => (
        <span className="text-[#52657a] tabular-nums">{item.minThreshold}</span>
      ),
    },
    {
      key: 'reserved',
      header: 'Reserved',
      align: 'right',
      render: (item) => <span className="tabular-nums">{item.reserved}</span>,
    },
    {
      key: 'distributed',
      header: 'Distributed',
      align: 'right',
      render: (item) => <span className="tabular-nums">{item.distributed}</span>,
    },
    {
      key: 'status',
      header: 'Stock Status',
      render: (item) => {
        const isLow = item.available < item.minThreshold;
        const deficit = item.minThreshold - item.available;
        return (
          <div className="space-y-1">
            <StatusBadge status={isLow ? 'Low Stock' : 'Healthy'} />
            {isLow && (
              <p className="text-[11px] text-rose-700 whitespace-nowrap tabular-nums">
                Restock {deficit} more {deficit === 1 ? 'unit' : 'units'}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(item)}
            aria-label={`Edit ${item.name}`}
            className="p-1.5 text-[#52657a] hover:text-[#0b1628] hover:bg-[#e7eef6] rounded-md transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => deleteInventoryItem(item.id)}
            aria-label={`Delete ${item.name}`}
            className="p-1.5 text-[#52657a] hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="ngo"
      title="Inventory Management"
      subtitle="Add, edit, delete, and monitor winter relief stock across all categories"
      actions={
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Item
        </button>
      }
    >
      <div className="space-y-5">
        {/* Toolbar */}
        <div className="bg-white border border-[#dce6f2] rounded-lg p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items, categories, or region..."
              className="w-full pl-9 pr-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 text-xs font-medium text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center p-1 bg-[#f4f7fb] border border-[#dce6f2] rounded-md">
              <button
                type="button"
                onClick={() => setStockFilter('All')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  stockFilter === 'All'
                    ? 'bg-white text-[#0b1628] shadow-sm'
                    : 'text-[#52657a] hover:text-[#0b1628]'
                }`}
              >
                All Stock
              </button>
              <button
                type="button"
                onClick={() => setStockFilter('Low')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  stockFilter === 'Low'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-[#52657a] hover:text-[#0b1628]'
                }`}
              >
                Low Alerts
              </button>
            </div>
          </div>
        </div>

        {lowStockAlerts.length > 0 && (
          <section className="bg-white border border-[#dce6f2] rounded-lg p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <h2 className="text-sm font-bold text-[#0b1628]">
                  Active Low-Stock Alerts ({lowStockAlerts.length})
                </h2>
              </div>
              <span className="text-xs text-[#64748b]">
                {alertsMode === 'live'
                  ? 'Live backend alerts · Synced via FastAPI'
                  : 'Demo alert data · Updates automatically when stock changes'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {lowStockAlerts.map((alert) => {
                const matchedItem = ngoItems.find((i) => i.id === alert.inventoryItemId);
                return (
                  <LowStockAlertCard
                    key={alert.id}
                    alert={alert}
                    compact
                    onEdit={matchedItem ? () => openEdit(matchedItem) : undefined}
                  />
                );
              })}
            </div>
          </section>
        )}

        <DataTable
          columns={columns}
          data={filtered}
          emptyTitle="No inventory records found"
          emptyDescription="Add a new winter relief item or clear your active filters."
          emptyAction={
            <button
              type="button"
              onClick={openAdd}
              className="px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer"
            >
              Add First Item
            </button>
          }
        />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Inventory Item' : 'Add Inventory Item'}
        subtitle="Changes persist locally in this demonstration workspace"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0b1628] mb-1">
              Item Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Thermal Wool Blankets"
              className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ItemCategory })
                }
                className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1">
                Condition
              </label>
              <select
                value={form.condition}
                onChange={(e) =>
                  setForm({
                    ...form,
                    condition: e.target.value as 'New' | 'Gently Used',
                  })
                }
                className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
              >
                <option value="New">New</option>
                <option value="Gently Used">Gently Used</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1">
                Available
              </label>
              <input
                type="number"
                min={0}
                value={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.value })}
                className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1">
                Reserved
              </label>
              <input
                type="number"
                min={0}
                value={form.reserved}
                onChange={(e) => setForm({ ...form, reserved: e.target.value })}
                className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1">
                Distributed
              </label>
              <input
                type="number"
                min={0}
                value={form.distributed}
                onChange={(e) => setForm({ ...form, distributed: e.target.value })}
                className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1">
                Min Threshold
              </label>
              <input
                type="number"
                min={0}
                value={form.minThreshold}
                onChange={(e) => setForm({ ...form, minThreshold: e.target.value })}
                className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0b1628] mb-1">
              Depot Location
            </label>
            <select
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#e7eef6]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-[#52657a] hover:text-[#0b1628] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#11223a] text-white text-xs font-semibold rounded-md hover:bg-[#192d4a] cursor-pointer"
            >
              {editing ? 'Save Changes' : 'Add to Inventory'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
