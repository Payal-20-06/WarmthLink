import React, { useState } from 'react';
import { Check, ShieldAlert } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DataTable, TableColumn } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { NGOProfile, VolunteerRecord } from '../../types';

export default function NGOManagement() {
  const { ngos, volunteers, updateNgoVerification, updateVolunteerVerification } =
    useStore();
  const [tab, setTab] = useState<'ngos' | 'volunteers'>('ngos');

  const ngoColumns: TableColumn<NGOProfile>[] = [
    {
      key: 'name',
      header: 'Organization',
      render: (n) => (
        <div>
          <p className="font-semibold text-[#0b1628]">{n.name}</p>
          <p className="text-xs text-[#52657a]">
            {n.region} · {n.contactPerson}
          </p>
        </div>
      ),
    },
    {
      key: 'specialization',
      header: 'Specialization',
      render: (n) => <span className="text-xs text-[#475569]">{n.specialization}</span>,
    },
    {
      key: 'families',
      header: 'Families Served',
      align: 'right',
      render: (n) => <span className="font-semibold tabular-nums">{n.familiesServed}</span>,
    },
    {
      key: 'status',
      header: 'Verification',
      render: (n) => <StatusBadge status={n.verificationStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (n) => (
        <div className="inline-flex items-center gap-2">
          {n.verificationStatus !== 'Verified' && (
            <button
              type="button"
              onClick={() => updateNgoVerification(n.id, 'Verified')}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors"
            >
              <Check className="w-3 h-3" />
              Verify
            </button>
          )}
          {n.verificationStatus === 'Verified' && (
            <button
              type="button"
              onClick={() => updateNgoVerification(n.id, 'Suspended')}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-md cursor-pointer transition-colors"
            >
              <ShieldAlert className="w-3 h-3" />
              Suspend
            </button>
          )}
        </div>
      ),
    },
  ];

  const volunteerColumns: TableColumn<VolunteerRecord>[] = [
    {
      key: 'name',
      header: 'Volunteer',
      render: (v) => (
        <div>
          <p className="font-semibold text-[#0b1628]">{v.name}</p>
          <p className="text-xs text-[#52657a]">
            {v.region} · {v.vehicleType}
          </p>
        </div>
      ),
    },
    {
      key: 'completed',
      header: 'Completed',
      align: 'right',
      render: (v) => <span className="tabular-nums">{v.completedDeliveries}</span>,
    },
    {
      key: 'active',
      header: 'Active Tasks',
      align: 'right',
      render: (v) => <span className="tabular-nums">{v.activeTasks}</span>,
    },
    {
      key: 'status',
      header: 'Verification',
      render: (v) => <StatusBadge status={v.status} />,
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (v) =>
        v.status !== 'Verified' ? (
          <button
            type="button"
            onClick={() => updateVolunteerVerification(v.id, 'Verified')}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors"
          >
            <Check className="w-3 h-3" />
            Approve
          </button>
        ) : (
          <span className="text-xs text-[#64748b] tabular-nums">
            Joined {v.joinedDate}
          </span>
        ),
    },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="NGO & Volunteer Management"
      subtitle="Verify partner credentials and oversee active field volunteers"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 p-1 bg-white border border-[#dce6f2] rounded-lg gap-1">
          <button
            type="button"
            onClick={() => setTab('ngos')}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors tabular-nums ${
              tab === 'ngos'
                ? 'bg-[#11223a] text-white'
                : 'text-[#52657a] hover:text-[#0b1628]'
            }`}
          >
            NGOs ({ngos.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('volunteers')}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors tabular-nums ${
              tab === 'volunteers'
                ? 'bg-[#11223a] text-white'
                : 'text-[#52657a] hover:text-[#0b1628]'
            }`}
          >
            Volunteers ({volunteers.length})
          </button>
        </div>

        {tab === 'ngos' ? (
          <DataTable columns={ngoColumns} data={ngos} />
        ) : (
          <DataTable columns={volunteerColumns} data={volunteers} />
        )}
      </div>
    </DashboardLayout>
  );
}
