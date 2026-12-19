import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DataTable, TableColumn } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { DonationRecord } from '../../types';

export default function DonationHistory() {
  const { donations } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return donations;
    return donations.filter((d) => d.status === statusFilter);
  }, [donations, statusFilter]);

  const columns: TableColumn<DonationRecord>[] = [
    {
      key: 'item',
      header: 'Contribution',
      render: (d) => (
        <div className="flex items-center gap-3">
          {d.imageUrl && (
            <img
              src={d.imageUrl}
              alt={d.category}
              referrerPolicy="no-referrer"
              className="w-12 h-10 object-cover rounded-sm border border-[#dce4ec] shrink-0"
            />
          )}
          <div>
            <p className="font-semibold text-[#1b2638]">{d.category}</p>
            <p className="text-xs text-[#5e7184] line-clamp-1">{d.itemDescription}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty',
      align: 'right',
      render: (d) => <span className="font-semibold">{d.quantity}</span>,
    },
    {
      key: 'ngo',
      header: 'Receiving NGO',
      render: (d) => (
        <div>
          <p className="font-medium">{d.targetNgoName}</p>
          <p className="text-xs text-[#5e7184]">{d.location}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Pledged On',
      render: (d) => (
        <span className="text-xs text-[#5e7184] tabular-nums">{d.createdAt}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => <StatusBadge status={d.status} />,
    },
  ];

  return (
    <DashboardLayout
      role="donor"
      title="Donation History"
      subtitle="Track every winter essential pledge from submission to community distribution"
      actions={
        <Link
          to="/donor"
          className="px-4 py-2 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm whitespace-nowrap"
        >
          New Pledge
        </Link>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Pledged', 'Scheduled Pickup', 'Received by NGO', 'Distributed'].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 text-xs font-semibold border rounded-sm cursor-pointer transition-colors ${
                  statusFilter === st
                    ? 'bg-[#1b2638] text-white border-[#1b2638]'
                    : 'bg-white text-[#5e7184] border-[#dce4ec] hover:text-[#1b2638]'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        <DataTable columns={columns} data={filtered} />
      </div>
    </DashboardLayout>
  );
}
