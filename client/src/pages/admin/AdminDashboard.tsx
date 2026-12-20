import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ClipboardList, PackageCheck, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';

export default function AdminDashboard() {
  const { ngos, volunteers, requests, inventory, deliveries, transfers, analytics } = useStore();

  const totals = useMemo(
    () => ({
      distributed: inventory.reduce((s, i) => s + i.distributed, 0),
      pendingNgos: ngos.filter((n) => n.verificationStatus === 'Pending Review').length,
      pendingReqs: requests.filter((r) => r.status === 'Pending Verification').length,
    }),
    [inventory, ngos, requests]
  );

  const regionalChart = useMemo(
    () =>
      ngos.map((ngo) => ({
        name: ngo.region.split(' ')[0],
        Families: ngo.familiesServed,
        Volunteers: ngo.activeVolunteers,
      })),
    [ngos]
  );

  return (
    <DashboardLayout
      role="admin"
      title="Admin Oversight Console"
      subtitle="Platform-wide NGO verification, community requests, transfers, and delivery monitoring"
      actions={
        <Link
          to="/admin/requests"
          className="px-4 py-2 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm whitespace-nowrap"
        >
          Review Requests ({totals.pendingReqs})
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total NGOs"
            value={analytics.ngos ?? ngos.length}
            helper={`${totals.pendingNgos} pending review`}
            icon={Building2}
            tone="navy"
          />
          <StatCard
            label="Total Volunteers"
            value={analytics.volunteers ?? volunteers.length}
            helper="Registered field coordinators"
            icon={Users}
          />
          <StatCard
            label="Community Requests"
            value={analytics.requests ?? requests.length}
            helper={`${totals.pendingReqs} awaiting verification`}
            icon={ClipboardList}
          />
          <StatCard
            label="Resources Distributed"
            value={totals.distributed.toLocaleString()}
            helper="Cumulative units delivered"
            icon={PackageCheck}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#dce4ec] rounded-sm p-6">
            <h2 className="text-base font-bold text-[#1b2638]">
              Families Served by Region
            </h2>
            <p className="text-xs text-[#5e7184] font-serif italic mb-4">
              Verified partner coverage across mountain districts
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionalChart} margin={{ left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ebf0f5" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#5e7184', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#5e7184', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="Families" fill="#1b2638" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#dce4ec] rounded-sm p-6">
            <h2 className="text-base font-bold text-[#1b2638] mb-4">
              Active Deliveries & Transfers
            </h2>
            <div className="divide-y divide-[#ebf0f5]">
              {deliveries.slice(0, 3).map((d) => (
                <div key={d.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1b2638] truncate">{d.communityName}</p>
                    <p className="text-[#5e7184]">
                      {d.volunteerName} · {d.quantity} {d.category}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
              {transfers.slice(0, 2).map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1b2638] truncate">
                      Transfer: {t.quantity} {t.category}
                    </p>
                    <p className="text-[#5e7184] truncate">
                      {t.fromNgoName} → {t.toNgoName}
                    </p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
