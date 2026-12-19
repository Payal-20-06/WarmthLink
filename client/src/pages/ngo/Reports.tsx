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
import { DISTRIBUTION_TREND, ITEM_CATEGORIES } from '../../data/mockData';
import { useStore } from '../../hooks/useStore';

const PIE_COLORS = ['#1b2638', '#637d91', '#7be4e2', '#476178', '#9ab0c1', '#2c374c'];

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
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download CSV
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#dce4ec] rounded-sm p-6">
            <h2 className="text-base font-bold text-[#1b2638]">
              Seasonal Distribution Trend (Demo)
            </h2>
            <p className="text-xs text-[#5e7184] font-serif italic mb-4">
              Monthly winter essentials distributed across participating regions
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DISTRIBUTION_TREND}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ebf0f5" />
                  <XAxis dataKey="month" tick={{ fill: '#5e7184', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#5e7184', fontSize: 12 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="blankets"
                    stackId="1"
                    stroke="#1b2638"
                    fill="#1b2638"
                    fillOpacity={0.75}
                  />
                  <Area
                    type="monotone"
                    dataKey="sweaters"
                    stackId="1"
                    stroke="#637d91"
                    fill="#637d91"
                    fillOpacity={0.65}
                  />
                  <Area
                    type="monotone"
                    dataKey="jackets"
                    stackId="1"
                    stroke="#3898a1"
                    fill="#7be4e2"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#dce4ec] rounded-sm p-6">
            <h2 className="text-base font-bold text-[#1b2638]">
              Distribution Share by Category
            </h2>
            <p className="text-xs text-[#5e7184] font-serif italic mb-4">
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
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={2}
                  >
                    {categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* Summary Report Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#dce4ec] rounded-sm p-5">
            <p className="text-xs text-[#5e7184]">Total Inventory SKUs</p>
            <p className="text-3xl font-bold tabular-nums text-[#1b2638] mt-1">
              {inventory.length}
            </p>
            <p className="text-xs font-serif italic text-[#637d91] mt-2">
              Spanning 6 winter essential categories
            </p>
          </div>
          <div className="bg-white border border-[#dce4ec] rounded-sm p-5">
            <p className="text-xs text-[#5e7184]">Community Requests Logged</p>
            <p className="text-3xl font-bold tabular-nums text-[#1b2638] mt-1">
              {requests.length}
            </p>
            <p className="text-xs font-serif italic text-[#637d91] mt-2">
              {requests.reduce((s, r) => s + r.familiesAffected, 0)} households represented
            </p>
          </div>
          <div className="bg-white border border-[#dce4ec] rounded-sm p-5">
            <p className="text-xs text-[#5e7184]">NGO Resource Transfers</p>
            <p className="text-3xl font-bold tabular-nums text-[#1b2638] mt-1">
              {transfers.length}
            </p>
            <p className="text-xs font-serif italic text-[#637d91] mt-2">
              {transfers.reduce((s, t) => s + t.quantity, 0)} units pooled across partners
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
