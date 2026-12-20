import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Reveal } from '../../components/Reveal';
import { DISTRIBUTION_TREND, ITEM_CATEGORIES } from '../../data/mockData';
import { useStore } from '../../hooks/useStore';

const PIE_COLORS = ['#11223a', '#52657a', '#93c5fd', '#f59e0b', '#fcd34d', '#dce6f2'];

export default function Reports() {
  const { inventory, requests, transfers, notify } = useStore();

  const categoryBreakdown = useMemo(
    () =>
      ITEM_CATEGORIES.map((category) => ({
        name: category,
        value: inventory
          .filter((i) => i.category === category)
          .reduce((s, i) => s + i.distributed, 0),
      })),
    [inventory]
  );

  const exportCsv = () => {
    const headers = ['Category,Item,NGO,Available,Reserved,Distributed'];
    const rows = inventory.map(
      (i) =>
        `"${i.category}","${i.name}","${i.ngoName}",${i.available},${i.reserved},${i.distributed}`
    );
    const blob = new Blob([[...headers, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'warmthlink-inventory-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    notify('CSV report downloaded', 'success');
  };

  return (
    <DashboardLayout
      role="ngo"
      title="Reports & Analytics"
      subtitle="Inventory distribution, community requirements, and inter-NGO transfer summaries"
      actions={
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          Download CSV
        </button>
      }
    >
      <div className="space-y-6">
        <Reveal variant="soft-scale">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-white border border-[#dce6f2] rounded-lg p-6 wl-card-lift">
            <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
              Seasonal Distribution Trend (Demo)
            </h2>
            <p className="text-xs text-[#52657a] mt-0.5 mb-4">
              Monthly winter essentials distributed across participating regions
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DISTRIBUTION_TREND}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7eef6" />
                  <XAxis dataKey="month" tick={{ fill: '#52657a', fontSize: 12 }} />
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="blankets"
                    stackId="1"
                    stroke="#11223a"
                    fill="#11223a"
                    fillOpacity={0.85}
                  />
                  <Area
                    type="monotone"
                    dataKey="sweaters"
                    stackId="1"
                    stroke="#3b82f6"
                    fill="#93c5fd"
                    fillOpacity={0.8}
                  />
                  <Area
                    type="monotone"
                    dataKey="jackets"
                    stackId="1"
                    stroke="#d97706"
                    fill="#f59e0b"
                    fillOpacity={0.85}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#dce6f2] rounded-lg p-6 wl-card-lift">
            <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
              Distribution Share by Category
            </h2>
            <p className="text-xs text-[#52657a] mt-0.5 mb-4">
              Cumulative units delivered across all NGOs
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={94}
                    paddingAngle={2}
                  >
                    {categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#11223a',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
          </div>
        </Reveal>

        {/* Summary Report Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Reveal delayMs={0}>
            <div className="wl-card-lift bg-white border border-[#dce6f2] hover:border-[#f59e0b]/45 rounded-lg p-5">
              <p className="text-xs font-medium text-[#52657a]">Total Inventory SKUs</p>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#0b1628] mt-1.5">
                {inventory.length}
              </p>
              <p className="text-xs text-[#64748b] mt-2">
                Spanning 6 winter essential categories
              </p>
            </div>
          </Reveal>
          <Reveal delayMs={55}>
            <div className="wl-card-lift bg-white border border-[#dce6f2] hover:border-[#f59e0b]/45 rounded-lg p-5">
              <p className="text-xs font-medium text-[#52657a]">Community Requests Logged</p>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#0b1628] mt-1.5">
                {requests.length}
              </p>
              <p className="text-xs text-[#64748b] mt-2 tabular-nums">
                {requests.reduce((s, r) => s + r.familiesAffected, 0)} households represented
              </p>
            </div>
          </Reveal>
          <Reveal delayMs={110}>
            <div className="wl-card-lift bg-white border border-[#dce6f2] hover:border-[#f59e0b]/45 rounded-lg p-5">
              <p className="text-xs font-medium text-[#52657a]">NGO Resource Transfers</p>
              <p className="font-display text-3xl font-extrabold tabular-nums text-[#0b1628] mt-1.5">
                {transfers.length}
              </p>
              <p className="text-xs text-[#64748b] mt-2 tabular-nums">
                {transfers.reduce((s, t) => s + t.quantity, 0)} units pooled across partners
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </DashboardLayout>
  );
}
