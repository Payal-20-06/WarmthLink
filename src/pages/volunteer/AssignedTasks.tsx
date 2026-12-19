import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DataTable, TableColumn } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { DeliveryTask } from '../../types';

export default function AssignedTasks() {
  const { deliveries } = useStore();
  const [filter, setFilter] = useState<'All' | 'Open' | 'Completed'>('All');

  const filtered = useMemo(() => {
    if (filter === 'Open') {
      return deliveries.filter(
        (d) => d.status !== 'Delivered' && d.status !== 'Receipt Confirmed'
      );
    }
    if (filter === 'Completed') {
      return deliveries.filter(
        (d) => d.status === 'Delivered' || d.status === 'Receipt Confirmed'
      );
    }
    return deliveries;
  }, [deliveries, filter]);

  const columns: TableColumn<DeliveryTask>[] = [
    {
      key: 'community',
      header: 'Destination',
      render: (d) => (
        <div>
          <p className="font-semibold text-[#1b2638]">{d.communityName}</p>
          <p className="text-xs text-[#5e7184]">{d.location}</p>
        </div>
      ),
    },
    {
      key: 'load',
      header: 'Relief Load',
      render: (d) => (
        <div>
          <p className="font-medium tabular-nums">
            {d.quantity} {d.category}
          </p>
          <p className="text-xs text-[#5e7184]">{d.ngoName}</p>
        </div>
      ),
    },
    {
      key: 'urgency',
      header: 'Urgency',
      render: (d) => <StatusBadge status={d.urgency} />,
    },
    {
      key: 'status',
      header: 'Stage',
      render: (d) => <StatusBadge status={d.status} />,
    },
    {
      key: 'scheduled',
      header: 'Updated',
      render: (d) => (
        <span className="text-xs text-[#5e7184] tabular-nums">{d.updatedAt}</span>
      ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: () => (
        <Link
          to="/volunteer/deliveries"
          className="text-xs font-semibold text-[#1b2638] underline hover:text-[#50697d] whitespace-nowrap"
        >
          Update Status
        </Link>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="volunteer"
      title="Assigned Tasks"
      subtitle="All current pickups, in-transit deliveries, and confirmed handoffs"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          {(['All', 'Open', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 text-xs font-semibold border rounded-sm cursor-pointer transition-colors ${
                filter === tab
                  ? 'bg-[#1b2638] text-white border-[#1b2638]'
                  : 'bg-white text-[#5e7184] border-[#dce4ec] hover:text-[#1b2638]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <DataTable columns={columns} data={filtered} />
      </div>
    </DashboardLayout>
  );
}
