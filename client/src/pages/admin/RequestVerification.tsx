import React, { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DataTable, TableColumn } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { CommunityRequest } from '../../types';

export default function RequestVerification() {
  const { requests, updateRequestStatus } = useStore();
  const [filter, setFilter] = useState<'All' | 'Pending Verification' | 'Verified'>('All');

  const filtered = useMemo(() => {
    if (filter === 'All') return requests;
    return requests.filter((r) => r.status === filter);
  }, [requests, filter]);

  const columns: TableColumn<CommunityRequest>[] = [
    {
      key: 'community',
      header: 'Community Request',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#0b1628]">{r.communityName}</p>
          <p className="text-xs text-[#52657a]">
            {r.location} · Reported by {r.reportedBy}
          </p>
        </div>
      ),
    },
    {
      key: 'need',
      header: 'Requirement',
      render: (r) => (
        <span className="tabular-nums text-xs font-medium text-[#0b1628]">
          {r.quantityRequired} {r.category} ({r.familiesAffected} families)
        </span>
      ),
    },
    {
      key: 'urgency',
      header: 'Urgency',
      render: (r) => <StatusBadge status={r.urgency} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Verification',
      align: 'right',
      render: (r) =>
        r.status === 'Pending Verification' ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateRequestStatus(r.id, 'Verified')}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors"
            >
              <Check className="w-3 h-3" />
              Verify
            </button>
            <button
              type="button"
              onClick={() => updateRequestStatus(r.id, 'Rejected')}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-md cursor-pointer transition-colors"
            >
              <X className="w-3 h-3" />
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-[#64748b] tabular-nums">{r.reportedAt}</span>
        ),
    },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Request Verification Queue"
      subtitle="Verify incoming community assessments so NGOs can safely match and allocate resources"
    >
      <div className="space-y-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#dce6f2] rounded-md">
          {(['All', 'Pending Verification', 'Verified'] as const).map((tab) => (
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
