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
          <p className="font-semibold text-[#1b2638]">{n.name}</p>
          <p className="text-xs text-[#5e7184]">
            {n.region} · {n.contactPerson}
          </p>
        </div>
      ),
    },
    {
      key: 'specialization',
      header: 'Specialization',
      render: (n) => (
        <span className="text-xs text-[#4f6070]">{n.specialization}</span>
      ),
    },
    {
      key: 'families',
      header: 'Families Served',
      align: 'right',
      render: (n) => n.familiesServed,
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
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1b2638] text-white text-xs font-semibold rounded-sm cursor-pointer"
            >
              <Check className="w-3 h-3" />
              Verify
            </button>
          )}
          {n.verificationStatus === 'Verified' && (
            <button
              type="button"
              onClick={() => updateNgoVerification(n.id, 'Suspended')}
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-rose-200 text-rose-700 text-xs font-semibold rounded-sm cursor-pointer"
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
          <p className="font-semibold text-[#1b2638]">{v.name}</p>
          <p className="text-xs text-[#5e7184]">
            {v.region} · {v.vehicleType}
          </p>
        </div>
      ),
    },
    {
      key: 'completed',
      header: 'Completed',
      align: 'right',
      render: (v) => v.completedDeliveries,
    },
    {
      key: 'active',
      header: 'Active Tasks',
      align: 'right',
      render: (v) => v.activeTasks,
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
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1b2638] text-white text-xs font-semibold rounded-sm cursor-pointer"
          >
            <Check className="w-3 h-3" />
            Approve
          </button>
        ) : (
          <span className="text-xs text-[#5e7184] font-serif italic">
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('ngos')}
            className={`px-4 py-2 text-xs font-semibold border rounded-sm cursor-pointer ${
              tab === 'ngos'
                ? 'bg-[#1b2638] text-white border-[#1b2638]'
                : 'bg-white text-[#5e7184] border-[#dce4ec]'
            }`}
          >
            NGOs ({ngos.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('volunteers')}
            className={`px-4 py-2 text-xs font-semibold border rounded-sm cursor-pointer ${
              tab === 'volunteers'
                ? 'bg-[#1b2638] text-white border-[#1b2638]'
                : 'bg-white text-[#5e7184] border-[#dce4ec]'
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
