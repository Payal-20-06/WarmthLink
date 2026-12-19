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
          <p className="font-semibold text-[#1b2638]">{r.communityName}</p>
          <p className="text-xs text-[#5e7184]">
            {r.location} · Reported by {r.reportedBy}
          </p>
        </div>
      ),
    },
    {
      key: 'need',
      header: 'Requirement',
      render: (r) => (
        <span className="tabular-nums text-xs font-medium">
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
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1b2638] text-white text-xs font-semibold rounded-sm cursor-pointer"
            >
              <Check className="w-3 h-3" />
              Verify
            </button>
            <button
              type="button"
              onClick={() => updateRequestStatus(r.id, 'Rejected')}
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-rose-200 text-rose-700 text-xs font-semibold rounded-sm cursor-pointer"
            >
              <X className="w-3 h-3" />
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-[#5e7184] font-serif italic">
            {r.reportedAt}
          </span>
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
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Pending Verification', 'Verified'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 text-xs font-semibold border rounded-sm cursor-pointer ${
                filter === tab
                  ? 'bg-[#1b2638] text-white border-[#1b2638]'
                  : 'bg-white text-[#5e7184] border-[#dce4ec]'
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
