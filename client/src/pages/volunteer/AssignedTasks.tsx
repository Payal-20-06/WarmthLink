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
          <p className="font-semibold text-[#0b1628]">{d.communityName}</p>
          <p className="text-xs text-[#52657a]">{d.location}</p>
        </div>
      ),
    },
    {
      key: 'load',
      header: 'Relief Load',
      render: (d) => (
        <div>
          <p className="font-medium text-[#0b1628] tabular-nums">
            {d.quantity} {d.category}
          </p>
          <p className="text-xs text-[#52657a]">{d.ngoName}</p>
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
        <span className="text-xs text-[#52657a] tabular-nums">{d.updatedAt}</span>
      ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: () => (
        <Link
          to="/volunteer/deliveries"
          className="text-xs font-semibold text-[#11223a] underline decoration-[#f59e0b] underline-offset-2 hover:text-[#d97706] whitespace-nowrap"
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
        <div className="inline-flex items-center p-1 bg-white border border-[#dce6f2] rounded-md gap-1">
          {(['All', 'Open', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors whitespace-nowrap ${
                filter === tab
                  ? 'bg-[#11223a] text-white'
                  : 'text-[#52657a] hover:text-[#0b1628]'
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
