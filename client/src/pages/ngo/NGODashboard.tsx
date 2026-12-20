import { VerificationStatusCard } from '../../components/VerificationStatusCard';
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Package,
  PackageCheck,
  PackageOpen,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { ITEM_CATEGORIES } from '../../data/mockData';

export default function NGODashboard() {
  const { inventory, requests, transfers, deliveries, volunteers, assignDelivery, analytics, lowStockAlerts } = useStore();
  const [selectedVolunteer, setSelectedVolunteer] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const ngoStock = inventory;
    const available = analytics.available_units ?? ngoStock.reduce((s, i) => s + i.available, 0);
    const reserved = ngoStock.reduce((s, i) => s + i.reserved, 0);
    const distributed = ngoStock.reduce((s, i) => s + i.distributed, 0);
    const pendingReqs = requests.filter(
      (r) => r.status === 'Pending Verification' || r.status === 'Verified'
    ).length;
    const lowStock = lowStockAlerts !== null ? lowStockAlerts.map((alert) => ({ id: alert.id, name: alert.itemName, available: alert.availableStock, minThreshold: alert.minThreshold })) : ngoStock.filter((i) => i.available < i.minThreshold);
    return { available, reserved, distributed, pendingReqs, lowStock };
  }, [inventory, requests, analytics, lowStockAlerts]);

  const chartData = useMemo(
    () =>
      ITEM_CATEGORIES.map((category) => {
        const items = inventory.filter(
          (i) => i.category === category
        );
        return {
          category: category === 'Other Essentials' ? 'Essentials' : category,
          Available: items.reduce((s, i) => s + i.available, 0),
          Reserved: items.reduce((s, i) => s + i.reserved, 0),
          Distributed: items.reduce((s, i) => s + i.distributed, 0),
        };
      }),
    [inventory]
  );

  const urgentNeeds = useMemo(
    () =>
      requests
        .filter((r) => r.urgency === 'Critical' || r.urgency === 'High')
        .slice(0, 4),
    [requests]
  );

  return (
    <DashboardLayout
      role="ngo"
      title="NGO Operations Overview"
      subtitle="Inventory, requests and transfer activity for your NGO"
      actions={
        <Link
          to="/ngo/matching"
          className="px-4 py-2 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm transition-colors whitespace-nowrap"
        >
          Run Smart Matching
        </Link>
      }
    >
      <div className="space-y-6">\n        <VerificationStatusCard />
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Available Stock"
            value={stats.available.toLocaleString()}
            helper="Ready for dispatch"
            icon={Package}
            tone="navy"
          />
          <StatCard
            label="Reserved Stock"
            value={stats.reserved.toLocaleString()}
            helper="Held for approved needs"
            icon={PackageOpen}
          />
          <StatCard
            label="Distributed Stock"
            value={stats.distributed.toLocaleString()}
            helper="Delivered this season"
            icon={PackageCheck}
          />
          <StatCard
            label="Pending Requests"
            value={stats.pendingReqs}
            helper={`${stats.lowStock.length} low-stock alerts`}
            icon={ClipboardList}
            tone={stats.lowStock.length > 0 ? 'alert' : 'default'}
          />
        </div>

        {/* Analytics + Low Stock Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-8 bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#1b2638]">
                  Inventory Analytics by Category
                </h2>
                <p className="text-xs text-[#5e7184] font-serif italic">
                  Available, reserved, and distributed units across winter essentials
                </p>
              </div>
              <Link
                to="/ngo/inventory"
                className="text-xs font-semibold text-[#50697d] hover:text-[#1b2638] whitespace-nowrap"
              >
                Manage Stock â†’
              </Link>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ebf0f5" vertical={false} />
                  <XAxis dataKey="category" tick={{ fill: '#5e7184', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#5e7184', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1b2638',
                      border: 'none',
                      borderRadius: '2px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Available" fill="#637d91" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Reserved" fill="#7be4e2" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Distributed" fill="#1b2638" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-4 bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#1b2638]">Low-Stock Alerts</h2>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            {stats.lowStock.length === 0 ? (
              <p className="text-sm text-[#5e7184]">All categories are above minimum thresholds.</p>
            ) : (
              <div className="space-y-3 flex-1">
                {stats.lowStock.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 border border-rose-200 bg-rose-50/50 rounded-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1b2638] leading-snug">
                        {item.name}
                      </p>
                      <StatusBadge status="Low Stock" />
                    </div>
                    <p className="mt-1.5 text-xs text-[#5e7184] tabular-nums">
                      {item.available} available Â· Threshold {item.minThreshold}
                    </p>
                    <Link
                      to="/ngo/sharing"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1b2638] hover:text-[#50697d]"
                    >
                      Request surplus transfer <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Urgent Needs & Recent Transfers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#1b2638]">Urgent Community Needs</h2>
              <Link
                to="/ngo/requests"
                className="text-xs font-semibold text-[#50697d] hover:text-[#1b2638]"
              >
                View all â†’
              </Link>
            </div>
            <div className="divide-y divide-[#ebf0f5]">
              {urgentNeeds.map((req) => (
                <div
                  key={req.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1b2638] truncate">
                      {req.communityName}
                    </p>
                    <p className="text-xs text-[#5e7184]">
                      {req.location} Â· {req.familiesAffected} families Â· {req.quantityRequired}{' '}
                      {req.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={req.urgency} />
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#1b2638]">Recent Activities</h2>
              <Link
                to="/ngo/sharing"
                className="text-xs font-semibold text-[#50697d] hover:text-[#1b2638]"
              >
                Transfers â†’
              </Link>
            </div>
            <div className="divide-y divide-[#ebf0f5]">
              {transfers.slice(0, 4).map((trf) => (
                <div key={trf.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1b2638] truncate">
                      {trf.quantity} {trf.category}
                    </p>
                    <StatusBadge status={trf.status} />
                  </div>
                  <p className="text-xs text-[#5e7184]">
                    {trf.fromNgoName} â†’ {trf.toNgoName}
                  </p>
                  <p className="text-[11px] font-serif italic text-[#7a8b9c]">
                    {trf.requestedAt}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-[#1b2638]">Delivery Assignment Queue</h2>
            <span className="text-xs text-[#5e7184]">Assign verified volunteers to reserved allocations</span>
          </div>
          {deliveries.filter(d => !d.volunteerId).length === 0 ? (
            <p className="text-sm text-[#5e7184]">No unassigned deliveries. New allocations will appear here.</p>
          ) : (
            <div className="divide-y divide-[#ebf0f5]">
              {deliveries.filter(d => !d.volunteerId).map(task => (
                <div key={task.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#1b2638]">{task.communityName}</p>
                    <p className="text-xs text-[#5e7184]">{task.quantity} {task.category} Â· {task.location}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Choose volunteer for ${task.communityName}`}
                      value={selectedVolunteer[task.allocationId || task.id] || ''}
                      onChange={e => setSelectedVolunteer(prev => ({ ...prev, [task.allocationId || task.id]: e.target.value }))}
                      className="px-3 py-2 text-xs border border-[#dce4ec] rounded-sm bg-white"
                    >
                      <option value="">Select verified volunteer</option>
                      {volunteers.filter(v => v.status === 'Verified').map(v => <option key={v.id} value={v.id}>{v.name} Â· {v.region}</option>)}
                    </select>
                    <button
                      type="button"
                      disabled={!selectedVolunteer[task.allocationId || task.id]}
                      onClick={() => { const volunteerId = selectedVolunteer[task.allocationId || task.id]; if (task.allocationId && volunteerId) assignDelivery(task.allocationId, volunteerId); }}
                      className="px-3 py-2 bg-[#1b2638] disabled:opacity-40 text-white text-xs font-semibold rounded-sm"
                    >Assign</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

