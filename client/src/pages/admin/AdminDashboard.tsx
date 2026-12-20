import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ClipboardList, PackageCheck, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Reveal } from '../../components/Reveal';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';

export default function AdminDashboard() {
  const { ngos, volunteers, requests, inventory, deliveries, transfers } = useStore();

  const totals = useMemo(
    () => ({
      distributed: inventory.reduce((s, i) => s + i.distributed, 0),
      pendingNgos: ngos.filter((n) => n.verificationStatus === 'Pending Review').length,
      pendingReqs: requests.filter((r) => r.status === 'Pending Verification').length,
    }),
    [inventory, ngos, requests]
  );

  const regionalChart = useMemo(() => {
    const rows = ngos.map((ngo) => ({
      name: ngo.region.split(' ')[0],
      Families: ngo.familiesServed,
      Volunteers: ngo.activeVolunteers,
    }));
    return rows;
  }, [ngos]);

  const maxFamilies = useMemo(
    () => Math.max(0, ...regionalChart.map((r) => r.Families)),
    [regionalChart]
  );

  return (
    <DashboardLayout
      role="admin"
      title="Admin Oversight Console"
      subtitle="Platform-wide NGO verification, community requests, transfers, and delivery monitoring (Demo)"
      actions={
        <Link
          to="/admin/requests"
          className="px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md whitespace-nowrap transition-colors shadow-sm"
        >
          Review Requests ({totals.pendingReqs})
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Reveal delayMs={0}>
            <StatCard
              label="Total NGOs"
              value={ngos.length}
              helper={`${totals.pendingNgos} pending review`}
              icon={Building2}
              tone="navy"
            />
          </Reveal>
          <Reveal delayMs={50}>
            <StatCard
              label="Total Volunteers"
              value={volunteers.length}
              helper="Registered field coordinators"
              icon={Users}
            />
          </Reveal>
          <Reveal delayMs={100}>
            <StatCard
              label="Community Requests"
              value={requests.length}
              helper={`${totals.pendingReqs} awaiting verification`}
              icon={ClipboardList}
            />
          </Reveal>
          <Reveal delayMs={150}>
            <StatCard
              label="Resources Distributed"
              value={totals.distributed.toLocaleString()}
              helper="Cumulative units delivered"
              icon={PackageCheck}
            />
          </Reveal>
        </div>

        <Reveal variant="soft-scale" delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#dce6f2] rounded-lg p-6">
            <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
              Families Served by Region (Demo)
            </h2>
            <p className="text-xs text-[#52657a] mt-0.5 mb-4">
              Verified partner coverage across mountain districts
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionalChart} margin={{ left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7eef6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#52657a', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#52657a', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#11223a',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Families" radius={[4, 4, 0, 0]}>
                    {regionalChart.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.Families === maxFamilies ? '#f59e0b' : '#11223a'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#dce6f2] rounded-lg p-6">
            <h2 className="text-base font-bold text-[#0b1628] mb-4 tracking-tight">
              Active Deliveries & Transfers
            </h2>
            <div className="divide-y divide-[#e7eef6]">
              {deliveries.slice(0, 3).map((d) => (
                <div
                  key={d.id}
                  className="py-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0b1628] truncate">
                      {d.communityName}
                    </p>
                    <p className="text-[#52657a] mt-0.5 tabular-nums">
                      {d.volunteerName} · {d.quantity} {d.category}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
              {transfers.slice(0, 2).map((t) => (
                <div
                  key={t.id}
                  className="py-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0b1628] truncate tabular-nums">
                      Transfer: {t.quantity} {t.category}
                    </p>
                    <p className="text-[#52657a] mt-0.5 truncate">
                      {t.fromNgoName} → {t.toNgoName}
                    </p>
                  </div>
                  <StatusBadge status={t.status} />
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
