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
              className="w-12 h-10 object-cover rounded-md border border-[#dce6f2] shrink-0"
            />
          )}
          <div>
            <p className="font-semibold text-[#0b1628]">{d.category}</p>
            <p className="text-xs text-[#52657a] line-clamp-1">{d.itemDescription}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty',
      align: 'right',
      render: (d) => <span className="font-semibold tabular-nums">{d.quantity}</span>,
    },
    {
      key: 'ngo',
      header: 'Receiving NGO',
      render: (d) => (
        <div>
          <p className="font-medium text-[#0b1628]">{d.targetNgoName}</p>
          <p className="text-xs text-[#52657a]">{d.location}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Pledged On',
      render: (d) => (
        <span className="text-xs text-[#52657a] tabular-nums">{d.createdAt}</span>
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
          className="px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md whitespace-nowrap transition-colors shadow-sm"
        >
          New Pledge
        </Link>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#dce6f2] rounded-md w-fit max-w-full">
          {['All', 'Pledged', 'Scheduled Pickup', 'Received by NGO', 'Distributed'].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#11223a] text-white'
                    : 'text-[#52657a] hover:text-[#0b1628]'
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
