import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeftRight,
  ChevronRight,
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
import { LowStockAlertCard } from '../../components/LowStockAlertCard';
import { Reveal } from '../../components/Reveal';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { ITEM_CATEGORIES } from '../../data/mockData';

export default function NGODashboard() {
  const { inventory, requests, transfers, lowStockAlerts, alertsMode } = useStore();

  const stats = useMemo(() => {
    const ngoStock = inventory.filter((i) => i.ngoId === 'ngo-1');
    const available = ngoStock.reduce((s, i) => s + i.available, 0);
    const reserved = ngoStock.reduce((s, i) => s + i.reserved, 0);
    const distributed = ngoStock.reduce((s, i) => s + i.distributed, 0);
    const pendingReqs = requests.filter(
      (r) => r.status === 'Pending Verification' || r.status === 'Verified'
    ).length;
    const lowStock = ngoStock.filter((i) => i.available < i.minThreshold);
    return { available, reserved, distributed, pendingReqs, lowStock };
  }, [inventory, requests]);

  const chartData = useMemo(
    () =>
      ITEM_CATEGORIES.map((category) => {
        const items = inventory.filter(
          (i) => i.ngoId === 'ngo-1' && i.category === category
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
      subtitle="Himalaya Care Foundation · Demonstration data synced locally"
      actions={
        <Link
          to="/ngo/matching"
          className="px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shadow-sm"
        >
          Run Smart Matching
        </Link>
      }
    >
      <div className="space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Reveal delayMs={0}>
            <StatCard
              label="Available Stock"
              value={stats.available.toLocaleString()}
              helper="Ready for dispatch"
              icon={Package}
              tone="navy"
            />
          </Reveal>
          <Reveal delayMs={50}>
            <StatCard
              label="Reserved Stock"
              value={stats.reserved.toLocaleString()}
              helper="Held for approved needs"
              icon={PackageOpen}
            />
          </Reveal>
          <Reveal delayMs={100}>
            <StatCard
              label="Distributed Stock"
              value={stats.distributed.toLocaleString()}
              helper="Delivered this season"
              icon={PackageCheck}
            />
          </Reveal>
          <Reveal delayMs={150}>
            <StatCard
              label="Pending Requests"
              value={stats.pendingReqs}
              helper={`${lowStockAlerts.length} active low-stock ${lowStockAlerts.length === 1 ? 'alert' : 'alerts'}`}
              icon={ClipboardList}
              tone={lowStockAlerts.length > 0 ? 'alert' : 'default'}
            />
          </Reveal>
        </div>

        {/* Analytics + Low Stock Alerts */}
        <Reveal variant="soft-scale" delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <section className="lg:col-span-8 bg-white border border-[#dce6f2] rounded-lg p-5 sm:p-6 flex flex-col wl-card-lift">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
                  Inventory Analytics by Category
                </h2>
                <p className="text-xs text-[#52657a] mt-0.5">
                  Available, reserved, and distributed units across winter essentials
                </p>
              </div>
              <Link
                to="/ngo/inventory"
                className="text-xs font-semibold text-[#11223a] hover:text-[#d97706] transition-colors whitespace-nowrap"
              >
                Manage Stock →
              </Link>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7eef6" vertical={false} />
                  <XAxis dataKey="category" tick={{ fill: '#52657a', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#52657a', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#11223a',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Available" fill="#64748b" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Reserved" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Distributed" fill="#11223a" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-4 bg-white border border-[#dce6f2] rounded-lg p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
                  Low-Stock Alerts
                </h2>
                <p className="text-xs text-[#52657a] tabular-nums mt-0.5">
                  {lowStockAlerts.length} active {lowStockAlerts.length === 1 ? 'alert' : 'alerts'}
                  {' · '}
                  {alertsMode === 'live' ? 'Live backend' : 'Demo mode'}
                </p>
              </div>
              <span className="w-8 h-8 rounded-md bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              </span>
            </div>
            {lowStockAlerts.length === 0 ? (
              <p className="text-sm text-[#52657a]">All categories are above minimum thresholds.</p>
            ) : (
              <div className="space-y-3 flex-1 max-h-80 overflow-y-auto pr-1">
                {lowStockAlerts.map((alert) => (
                  <LowStockAlertCard
                    key={alert.id}
                    alert={alert}
                    actionTo="/ngo/sharing"
                    actionLabel="Request surplus transfer"
                  />
                ))}
              </div>
            )}
            <p className="mt-4 pt-3 border-t border-[#e7eef6] text-[11px] text-[#64748b]">
              {alertsMode === 'live'
                ? 'Alerts synced from FastAPI + PostgreSQL + AWS Lambda pipeline.'
                : 'Demo alerts shown locally. Ready for FastAPI + PostgreSQL + AWS Lambda integration.'}
            </p>
          </section>
          </div>
        </Reveal>

        {/* Urgent Needs & Recent Activities */}
        <Reveal delayMs={40}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#dce6f2] rounded-lg p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
                Urgent Community Needs
              </h2>
              <Link
                to="/ngo/requests"
                className="text-xs font-semibold text-[#11223a] hover:text-[#d97706] transition-colors"
              >
                View all →
              </Link>
            </div>
            <div className="divide-y divide-[#e7eef6]">
              {urgentNeeds.map((req) => (
                <Link
                  key={req.id}
                  to="/ngo/requests"
                  className="py-3.5 -mx-2 px-2 rounded-md hover:bg-[#f4f7fb] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0b1628] truncate">
                      {req.communityName}
                    </p>
                    <p className="text-xs text-[#52657a] mt-0.5 tabular-nums">
                      {req.location} · {req.familiesAffected} families · {req.quantityRequired}{' '}
                      {req.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={req.urgency} />
                    <StatusBadge status={req.status} />
                    <ChevronRight className="w-4 h-4 text-[#94a3b8] group-hover:text-[#d97706] transition-colors hidden sm:block" />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#dce6f2] rounded-lg p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
                Recent Activities
              </h2>
              <Link
                to="/ngo/sharing"
                className="text-xs font-semibold text-[#11223a] hover:text-[#d97706] transition-colors"
              >
                Transfers →
              </Link>
            </div>
            <div className="divide-y divide-[#e7eef6]">
              {transfers.slice(0, 4).map((trf) => (
                <div key={trf.id} className="py-3.5 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#f4f7fb] border border-[#dce6f2] flex items-center justify-center shrink-0 mt-0.5">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#11223a]" />
                  </span>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0b1628] truncate tabular-nums">
                        {trf.quantity} {trf.category}
                      </p>
                      <StatusBadge status={trf.status} />
                    </div>
                    <p className="text-xs text-[#52657a]">
                      {trf.fromNgoName} → {trf.toNgoName}
                    </p>
                    <p className="text-[11px] text-[#64748b]">{trf.requestedAt}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          </div>
        </Reveal>
      </div>
    </DashboardLayout>
  );
}
